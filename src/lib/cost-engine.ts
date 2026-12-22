import { DEFAULT_ROUTING_SPLIT, MODEL_CATALOG, getModelOrThrow } from "./models";
import type {
  AlternativeModel,
  CostReport,
  LineOptimizationResult,
  ModelDef,
  QualityRequirement,
  QualityTier,
  WorkloadLine
} from "./types";

export const METERLINE_COMMITTED_DISCOUNT = 0.2;
export const HIGH_SAVINGS_THRESHOLD_USD = 1000;
export const ALREADY_EFFICIENT_THRESHOLD_USD = 50;
/** Steady-state hit rate on repeated prefix tokens (5% cold cache writes). */
export const CACHE_HIT_RATE = 0.95;

export function minTierForQuality(quality: QualityRequirement): QualityTier {
  if (quality === "must_stay_frontier") return 3;
  if (quality === "good_enough") return 2;
  return 1;
}

export function computeBaseMonthlyCost(
  model: ModelDef,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputM = (requestsPerMonth * avgInputTokens) / 1_000_000;
  const outputM = (requestsPerMonth * avgOutputTokens) / 1_000_000;
  return inputM * model.inputPer1M + outputM * model.outputPer1M;
}

function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildEffectiveCacheInputCost(
  model: ModelDef,
  avgInputTokens: number,
  repeatedPrefixShare: number
): { enabled: boolean; effectiveInputPer1M: number; note?: string } {
  const prefixTokens = avgInputTokens * repeatedPrefixShare;
  if (
    model.cacheReadPer1M === null ||
    repeatedPrefixShare <= 0 ||
    prefixTokens < model.minCacheTokens
  ) {
    return { enabled: false, effectiveInputPer1M: model.inputPer1M };
  }
  const writeRate = model.cacheWritePer1M ?? model.inputPer1M;
  const cachedPrefixRate =
    CACHE_HIT_RATE * model.cacheReadPer1M + (1 - CACHE_HIT_RATE) * writeRate;
  const blended =
    repeatedPrefixShare * cachedPrefixRate +
    (1 - repeatedPrefixShare) * model.inputPer1M;

  if (blended >= model.inputPer1M) {
    return { enabled: false, effectiveInputPer1M: model.inputPer1M };
  }
  return {
    enabled: true,
    effectiveInputPer1M: blended,
    note: `Prompt caching on ${model.name} (95% hit / 5% write across ${Math.round(repeatedPrefixShare * 100)}% repeated prefix).`
  };
}

function tierLabel(tier: QualityTier): string {
  if (tier === 3) return "Frontier";
  if (tier === 2) return "Mid-tier";
  return "Budget / Small";
}

function optimizeLine(line: WorkloadLine): LineOptimizationResult {
  const current = getModelOrThrow(line.modelId);
  const currentMonthlyCost = computeBaseMonthlyCost(
    current,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const assumptions: string[] = [];

  // Step 1: Model downgrade (strictly cheapest eligible model <= current cost)
  const requiredTier = minTierForQuality(line.qualityRequirement);
  const eligible = MODEL_CATALOG.filter(
    (m) => m.tierByTask[line.taskType] >= requiredTier
  );
  const sortedEligible = [...eligible].sort(
    (a, b) =>
      computeBaseMonthlyCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
      computeBaseMonthlyCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
  );
  const cheapestEligible = sortedEligible[0] ?? current;
  const cheapestEligibleCost = computeBaseMonthlyCost(
    cheapestEligible,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const recommended =
    cheapestEligibleCost < currentMonthlyCost ? cheapestEligible : current;
  const costAfterDowngrade =
    recommended.id === current.id ? currentMonthlyCost : cheapestEligibleCost;
  const downgradeSaving = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // Step 2: Prompt caching ON THE RECOMMENDED MODEL (never the replaced model)
  const cacheInfo = buildEffectiveCacheInputCost(
    recommended,
    line.avgInputTokens,
    line.repeatedPrefixShare
  );
  const inputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  const costAfterCaching = cacheInfo.enabled
    ? inputM * cacheInfo.effectiveInputPer1M + outputM * recommended.outputPer1M
    : costAfterDowngrade;
  const cachingSaving = Math.max(0, costAfterDowngrade - costAfterCaching);
  if (cacheInfo.note) assumptions.push(cacheInfo.note);

  // Step 3: Batch pricing applied on post-downgrade, post-cache spend
  let costAfterBatch = costAfterCaching;
  if (line.batchableShare > 0 && recommended.batchDiscount > 0) {
    if (recommended.batchStacksWithCache) {
      costAfterBatch =
        costAfterCaching * (1 - line.batchableShare * recommended.batchDiscount);
      assumptions.push(
        `Batch API (${Math.round(recommended.batchDiscount * 100)}% off) applied to ${Math.round(line.batchableShare * 100)}% delay-tolerant traffic on ${recommended.name}.`
      );
    } else {
      // Non-stacking providers (e.g., Groq/Mistral budget): only take the better rate per batch token
      const batchUnitCost = costAfterDowngrade * (1 - recommended.batchDiscount);
      const bestBatchSlice = Math.min(costAfterCaching, batchUnitCost);
      costAfterBatch =
        line.batchableShare * bestBatchSlice +
        (1 - line.batchableShare) * costAfterCaching;
      assumptions.push(
        `Non-stacking batch pricing applied to ${Math.round(line.batchableShare * 100)}% traffic (cheaper of cache or batch).`
      );
    }
  }
  const batchSaving = Math.max(0, costAfterCaching - costAfterBatch);

  // Step 4: Hybrid routing (only if recommended is tier >= 2 and a cheaper tier-1 exists)
  let routingSaving = 0;
  let routingSplitUsed = 0;
  let routedToModelName: string | null = null;
  let costAfterRouting = costAfterBatch;

  if (recommended.tierByTask[line.taskType] >= 2) {
    const cheapestSmall = [...MODEL_CATALOG]
      .sort(
        (a, b) =>
          computeBaseMonthlyCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
          computeBaseMonthlyCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
      )[0];
    if (cheapestSmall && cheapestSmall.id !== recommended.id) {
      const split = DEFAULT_ROUTING_SPLIT[line.taskType];
      // Compute small model cost using proportional cache/batch factor on the small model itself
      const smallCache = buildEffectiveCacheInputCost(
        cheapestSmall,
        line.avgInputTokens,
        line.repeatedPrefixShare
      );
      let smallMonthly =
        inputM * smallCache.effectiveInputPer1M + outputM * cheapestSmall.outputPer1M;
      if (line.batchableShare > 0 && cheapestSmall.batchDiscount > 0) {
        const smallBase = computeBaseMonthlyCost(
          cheapestSmall,
          line.requestsPerMonth,
          line.avgInputTokens,
          line.avgOutputTokens
        );
        if (cheapestSmall.batchStacksWithCache) {
          smallMonthly *= 1 - line.batchableShare * cheapestSmall.batchDiscount;
        } else {
          const smallBatch = smallBase * (1 - cheapestSmall.batchDiscount);
          smallMonthly =
            line.batchableShare * Math.min(smallMonthly, smallBatch) +
            (1 - line.batchableShare) * smallMonthly;
        }
      }
      if (smallMonthly < costAfterBatch) {
        const routedCost = (1 - split) * costAfterBatch + split * smallMonthly;
        routingSaving = Math.max(0, costAfterBatch - routedCost);
        costAfterRouting = routedCost;
        routingSplitUsed = split;
        routedToModelName = cheapestSmall.name;
        assumptions.push(
          `Hybrid routing sends ${Math.round(split * 100)}% of simple requests to ${cheapestSmall.name} and keeps ${Math.round((1 - split) * 100)}% on ${recommended.name}.`
        );
      }
    }
  }

  // Step 5: Meterline committed-capacity discount (flat 20% off optimized list price)
  const optimizedListCost = costAfterRouting;
  const totalListSaving = Math.max(0, currentMonthlyCost - optimizedListCost);
  const meterlineDiscountSaving =
    optimizedListCost * METERLINE_COMMITTED_DISCOUNT;
  const meterlineMonthlyCost = optimizedListCost - meterlineDiscountSaving;

  // Build top 3 options comparison (cheapest 3 eligible models at base list price)
  const topThreeOptions: AlternativeModel[] = sortedEligible
    .slice(0, 3)
    .map((m) => {
      const mCost = computeBaseMonthlyCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      const tier = m.tierByTask[line.taskType];
      const tradeOff =
        m.id === current.id
          ? "Current baseline — zero migration effort."
          : mCost > currentMonthlyCost
            ? `Higher cost than current baseline (+${roundUsd(mCost - currentMonthlyCost).toFixed(2)}/mo); listed as next-cheapest eligible option.`
            : tier < current.tierByTask[line.taskType]
              ? `Drops from ${tierLabel(current.tierByTask[line.taskType])} to ${tierLabel(tier)}; verify accuracy on 50 sample prompts.`
              : `Matches ${tierLabel(tier)} quality tier at lower list pricing.`;
      return {
        modelId: m.id,
        modelName: m.name,
        providerLabel: m.providerLabel,
        monthlyCost: roundUsd(mCost),
        qualityTier: tier,
        deltaFromCurrent: roundUsd(currentMonthlyCost - mCost),
        tradeOff
      };
    });

  const reason =
    recommended.id === current.id
      ? `${current.name} is already the lowest-cost model meeting your "${tierLabel(requiredTier)}" bar; remaining savings come from caching, batch, or routing.`
      : `Switching from ${current.name} to ${recommended.name} keeps "${tierLabel(recommended.tierByTask[line.taskType])}" quality for this task at lower per-token list rates.`;

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    currentModelName: current.name,
    recommendedModelId: recommended.id,
    recommendedModelName: recommended.name,
    currentMonthlyCost: roundUsd(currentMonthlyCost),
    downgradeSaving: roundUsd(downgradeSaving),
    cachingSaving: roundUsd(cachingSaving),
    batchSaving: roundUsd(batchSaving),
    routingSaving: roundUsd(routingSaving),
    routingSplitUsed,
    routedToModelName,
    optimizedListCost: roundUsd(optimizedListCost),
    totalListSaving: roundUsd(totalListSaving),
    meterlineDiscountSaving: roundUsd(meterlineDiscountSaving),
    meterlineMonthlyCost: roundUsd(meterlineMonthlyCost),
    reason,
    topThreeOptions,
    assumptions
  };
}

export function calculateCostReport(lines: WorkloadLine[]): CostReport {
  const results = lines.map(optimizeLine);

  const sum = (fn: (r: LineOptimizationResult) => number) =>
    roundUsd(results.reduce((acc, r) => acc + fn(r), 0));

  const currentMonthlyCost = sum((r) => r.currentMonthlyCost);
  const downgradeSaving = sum((r) => r.downgradeSaving);
  const cachingSaving = sum((r) => r.cachingSaving);
  const batchSaving = sum((r) => r.batchSaving);
  const routingSaving = sum((r) => r.routingSaving);
  const optimizedListCost = sum((r) => r.optimizedListCost);
  const totalMonthlyListSaving = sum((r) => r.totalListSaving);
  const meterlineDiscountSaving = sum((r) => r.meterlineDiscountSaving);
  const meterlineMonthlyCost = sum((r) => r.meterlineMonthlyCost);

  const totalAnnualListSaving = roundUsd(totalMonthlyListSaving * 12);
  const totalAnnualWithMeterlineSaving = roundUsd(
    (totalMonthlyListSaving + meterlineDiscountSaving) * 12
  );

  return {
    generatedAt: new Date().toISOString(),
    lines: results,
    totals: {
      currentMonthlyCost,
      downgradeSaving,
      cachingSaving,
      batchSaving,
      routingSaving,
      optimizedListCost,
      totalMonthlyListSaving,
      totalAnnualListSaving,
      meterlineDiscountSaving,
      meterlineMonthlyCost,
      totalAnnualWithMeterlineSaving
    },
    flags: {
      highSavings: totalMonthlyListSaving > HIGH_SAVINGS_THRESHOLD_USD,
      alreadyEfficient: totalMonthlyListSaving < ALREADY_EFFICIENT_THRESHOLD_USD
    },
    leverOrder: [
      "1. Model downgrade (cheapest model meeting required quality tier)",
      "2. Prompt caching (applied strictly on the recommended model, never the replaced one)",
      "3. Batch pricing (applied to remaining delay-tolerant share)",
      "4. Hybrid routing (easy-request split to cheapest tier-1 model)",
      "5. Meterline committed capacity (flat 20% discount layered on top of optimized list price)"
    ]
  };
}
