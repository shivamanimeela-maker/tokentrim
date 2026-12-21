import { describe, expect, it } from "vitest";
import {
  calculateCostReport,
  computeBaseMonthlyCost,
  METERLINE_COMMITTED_DISCOUNT
} from "../src/lib/cost-engine";
import { getModelOrThrow, MODEL_CATALOG } from "../src/lib/models";
import { IntakeResponseSchema } from "../src/lib/schema";
import type { WorkloadLine } from "../src/lib/types";

const BASE_LINE: WorkloadLine = {
  id: "line-1",
  label: "Support chatbot",
  provider: "openai",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  avgInputTokens: 3_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "must_stay_frontier",
  repeatedPrefixShare: 0.6,
  batchableShare: 0
};

describe("TokenTrim Deterministic Cost Engine", () => {
  it("T01: exposes at least 6 providers with flagship, mid, and small tiers", () => {
    const providers = new Set(MODEL_CATALOG.map((m) => m.provider));
    expect(providers.size).toBeGreaterThanOrEqual(6);
    for (const provider of providers) {
      const sizes = new Set(
        MODEL_CATALOG.filter((m) => m.provider === provider).map((m) => m.sizeClass)
      );
      expect(sizes.has("flagship")).toBe(true);
      expect(sizes.has("mid")).toBe(true);
      expect(sizes.has("small")).toBe(true);
    }
  });

  it("T02: computes baseline monthly cost exactly from per-1M token list prices", () => {
    const astra = getModelOrThrow("gpt-6.3-astra");
    // 40,000 * 3,000 = 120M input ($8/M = $960) + 40,000 * 500 = 20M output ($40/M = $800) => $1,760
    const cost = computeBaseMonthlyCost(astra, 40_000, 3_000, 500);
    expect(cost).toBeCloseTo(1760, 2);
  });

  it("T03: proves levers never double-count (sum of deltas equals total savings)", () => {
    const report = calculateCostReport([
      {
        ...BASE_LINE,
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.7,
        batchableShare: 0.5
      }
    ]);
    const line = report.lines[0]!;
    const sumOfLevers =
      line.downgradeSaving +
      line.cachingSaving +
      line.batchSaving +
      line.routingSaving;
    expect(Math.abs(sumOfLevers - line.totalListSaving)).toBeLessThanOrEqual(0.05);
    expect(
      Math.abs(line.currentMonthlyCost - sumOfLevers - line.optimizedListCost)
    ).toBeLessThanOrEqual(0.05);
  });

  it("T04: applies prompt caching strictly on the recommended model, not the replaced model", () => {
    const line: WorkloadLine = {
      id: "ticket-tagger",
      label: "Nightly ticket tagging",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 200_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 50,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0.75,
      batchableShare: 0
    };
    const report = calculateCostReport([line]);
    const result = report.lines[0]!;
    // Replacing Astra ($8/M) with a tiny model (<$0.15/M) leaves only pennies of caching saving — NOT Astra-scale caching!
    expect(result.recommendedModelId).not.toBe("gpt-6.3-astra");
    expect(result.cachingSaving).toBeLessThan(result.currentMonthlyCost * 0.05);
  });

  it("T05: never downgrades below frontier tier when qualityRequirement is must_stay_frontier", () => {
    const report = calculateCostReport([
      { ...BASE_LINE, taskType: "code_generation", qualityRequirement: "must_stay_frontier" }
    ]);
    const rec = getModelOrThrow(report.lines[0]!.recommendedModelId);
    expect(rec.tierByTask.code_generation).toBe(3);
  });

  it("T06: selects the lowest-cost eligible model when qualityRequirement is cheapest_that_works", () => {
    const report = calculateCostReport([
      {
        ...BASE_LINE,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0,
        batchableShare: 0
      }
    ]);
    const result = report.lines[0]!;
    const llama3bCost = computeBaseMonthlyCost(
      getModelOrThrow("llama-3.2-3b-instruct"),
      BASE_LINE.requestsPerMonth,
      BASE_LINE.avgInputTokens,
      BASE_LINE.avgOutputTokens
    );
    expect(result.recommendedModelId).toBe("llama-3.2-3b-instruct");
    expect(result.optimizedListCost).toBeCloseTo(llama3bCost, 2);
  });

  it("T07: returns $0 caching saving when recommended model has no cache pricing", () => {
    const report = calculateCostReport([
      {
        id: "llama-line",
        label: "Simple classifier",
        provider: "together",
        modelId: "llama-3.2-3b-instruct",
        requestsPerMonth: 100_000,
        avgInputTokens: 2_500,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.8,
        batchableShare: 0
      }
    ]);
    expect(report.lines[0]!.cachingSaving).toBe(0);
  });

  it("T08: honors 0% and 100% batchableShare boundaries", () => {
    const noBatch = calculateCostReport([
      { ...BASE_LINE, repeatedPrefixShare: 0, batchableShare: 0 }
    ]);
    const fullBatch = calculateCostReport([
      { ...BASE_LINE, repeatedPrefixShare: 0, batchableShare: 1 }
    ]);
    expect(noBatch.lines[0]!.batchSaving).toBe(0);
    expect(fullBatch.lines[0]!.batchSaving).toBeGreaterThan(0);
  });

  it("T09: applies flat 20% Meterline committed-capacity discount on top of optimized list cost", () => {
    const report = calculateCostReport([BASE_LINE]);
    const expected = report.totals.optimizedListCost * (1 - METERLINE_COMMITTED_DISCOUNT);
    expect(report.totals.meterlineMonthlyCost).toBeCloseTo(expected, 2);
    expect(report.totals.totalAnnualListSaving).toBeCloseTo(
      report.totals.totalMonthlyListSaving * 12,
      1
    );
  });

  it("T10: triggers highSavings (> $1,000/mo) and alreadyEfficient (< $50/mo) flags honestly", () => {
    const huge = calculateCostReport([BASE_LINE]);
    expect(huge.flags.highSavings).toBe(true);
    expect(huge.flags.alreadyEfficient).toBe(false);

    const tiny = calculateCostReport([
      {
        id: "tiny",
        label: "Low-volume internal tagger",
        provider: "together",
        modelId: "llama-3.2-3b-instruct",
        requestsPerMonth: 5_000,
        avgInputTokens: 500,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0,
        batchableShare: 0
      }
    ]);
    expect(tiny.flags.alreadyEfficient).toBe(true);
    expect(tiny.flags.highSavings).toBe(false);
    expect(tiny.totals.totalMonthlyListSaving).toBe(0);
  });
});

describe("TokenTrim LLM Intake Schema Validation (Zod)", () => {
  it("T11: accepts valid structured LLM output and preserves inferredFields markers", () => {
    const parsed = IntakeResponseSchema.safeParse({
      lines: [
        {
          id: "support-bot",
          label: "Customer support bot",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 40_000,
          avgInputTokens: 2_000,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "must_stay_frontier",
          repeatedPrefixShare: 0.6,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"]
        }
      ],
      assumptionsNote: "Estimated token lengths from typical support chats."
    });
    expect(parsed.success).toBe(true);
  });

  it("T12: rejects hallucinated model IDs, provider mismatch, and negative volumes", () => {
    const badModel = IntakeResponseSchema.safeParse({
      lines: [{ ...BASE_LINE, modelId: "gpt-99-imaginary" }]
    });
    expect(badModel.success).toBe(false);

    const mismatch = IntakeResponseSchema.safeParse({
      lines: [{ ...BASE_LINE, provider: "anthropic", modelId: "gpt-6.3-astra" }]
    });
    expect(mismatch.success).toBe(false);

    const negativeReq = IntakeResponseSchema.safeParse({
      lines: [{ ...BASE_LINE, requestsPerMonth: -500 }]
    });
    expect(negativeReq.success).toBe(false);
  });
});
