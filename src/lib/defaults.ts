import type { WorkloadLine } from "./types";

export const SAMPLE_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: "support-bot",
    label: "Customer support bot",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 3_000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "must_stay_frontier",
    repeatedPrefixShare: 0.6,
    batchableShare: 0
  },
  {
    id: "ticket-tagger",
    label: "Nightly ticket tagging job",
    provider: "anthropic",
    modelId: "claude-opus-5.5",
    requestsPerMonth: 200_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 80,
    taskType: "classification_extraction",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 1
  }
];

export const LEAN_EXAMPLE_LINES: WorkloadLine[] = [
  {
    id: "lean-classifier",
    label: "Low-volume internal classifier",
    provider: "together",
    modelId: "llama-3.2-3b-instruct",
    requestsPerMonth: 10_000,
    avgInputTokens: 600,
    avgOutputTokens: 100,
    taskType: "classification_extraction",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0,
    batchableShare: 0
  }
];

export function formatUsd(amount: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
}

export function createBlankLine(): WorkloadLine {
  return {
    id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    label: "New LLM workload",
    provider: "openai",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 25_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 0
  };
}
