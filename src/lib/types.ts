export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multistep";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

/** 1 = budget/small, 2 = mid-tier, 3 = frontier */
export type QualityTier = 1 | 2 | 3;

export interface ModelDef {
  id: string;
  provider: ProviderId;
  providerLabel: string;
  name: string;
  sizeClass: "flagship" | "mid" | "small";
  inputPer1M: number;
  outputPer1M: number;
  /** Read cost for cached input tokens ($/1M), or null if unsupported */
  cacheReadPer1M: number | null;
  /** Write cost for newly cached input tokens ($/1M), or null if no write surcharge */
  cacheWritePer1M: number | null;
  /** Minimum prefix length in tokens before provider caches */
  minCacheTokens: number;
  /** 24h async batch discount (e.g., 0.5 for 50% off), 0 if unsupported */
  batchDiscount: number;
  /** Whether batch discount stacks on top of prompt caching */
  batchStacksWithCache: boolean;
  /** Quality tier per task type (1=small, 2=mid, 3=frontier) */
  tierByTask: Record<TaskType, QualityTier>;
  pricingUrl: string;
  sourceDate: string;
  notes?: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Fraction [0, 1] of avgInputTokens that is a repeated prefix */
  repeatedPrefixShare: number;
  /** Fraction [0, 1] of requests that can wait up to 24h */
  batchableShare: number;
  /** Optional metadata from AI plain-English intake */
  inferredFields?: string[];
}

export interface AlternativeModel {
  modelId: string;
  modelName: string;
  providerLabel: string;
  monthlyCost: number;
  qualityTier: QualityTier;
  deltaFromCurrent: number;
  tradeOff: string;
}

export interface LineOptimizationResult {
  lineId: string;
  label: string;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  currentMonthlyCost: number;
  downgradeSaving: number;
  cachingSaving: number;
  batchSaving: number;
  routingSaving: number;
  routingSplitUsed: number;
  routedToModelName: string | null;
  optimizedListCost: number;
  totalListSaving: number;
  meterlineDiscountSaving: number;
  meterlineMonthlyCost: number;
  reason: string;
  topThreeOptions: AlternativeModel[];
  assumptions: string[];
}

export interface CostReport {
  generatedAt: string;
  lines: LineOptimizationResult[];
  totals: {
    currentMonthlyCost: number;
    downgradeSaving: number;
    cachingSaving: number;
    batchSaving: number;
    routingSaving: number;
    optimizedListCost: number;
    totalMonthlyListSaving: number;
    totalAnnualListSaving: number;
    meterlineDiscountSaving: number;
    meterlineMonthlyCost: number;
    totalAnnualWithMeterlineSaving: number;
  };
  flags: {
    /** True when total monthly savings (list or with Meterline) exceed $1,000 */
    highSavings: boolean;
    /** True when total monthly list savings are under $50 */
    alreadyEfficient: boolean;
  };
  leverOrder: string[];
}
