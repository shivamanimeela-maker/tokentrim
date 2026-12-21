import type { ModelDef, ProviderId, TaskType } from "./types";

const CHECKED_DATE = "2026-12-21";

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  together: "Together AI (Open-Weight)"
};

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Support",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic_multistep: "Agentic / Multi-step"
};

/**
 * Share of requests assumed routable to the cheapest tier-1 model when the
 * primary recommended model is tier 2 or 3 (applied strictly after downgrade,
 * caching, and batch levers to avoid double-counting).
 */
export const DEFAULT_ROUTING_SPLIT: Record<TaskType, number> = {
  classification_extraction: 0.6,
  summarisation: 0.4,
  chat: 0.4,
  rag_qa: 0.3,
  code_generation: 0.2,
  agentic_multistep: 0.15
};

/**
 * Official pricing verified 2026-12-21 across 6 providers (19 model entries).
 * See PRICING_SOURCES.md and MODEL_TIERS.md for source links & judgment notes.
 */
export const MODEL_CATALOG: ModelDef[] = [
  // ── OpenAI (short context <= 272K) ──────────────────────────────────────
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6.3 Astra",
    sizeClass: "flagship",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadPer1M: 0.4,
    cacheWritePer1M: 10.0,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3
    },
    pricingUrl: "https://openai.com/api/pricing/",
    sourceDate: CHECKED_DATE,
    notes: "Short context (<= 272K tokens). 30m default cache write 1.25x."
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6.2 Sol",
    sizeClass: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 2,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 2
    },
    pricingUrl: "https://openai.com/api/pricing/",
    sourceDate: CHECKED_DATE
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6 Luna",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 1,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://openai.com/api/pricing/",
    sourceDate: CHECKED_DATE
  },

  // ── Anthropic ────────────────────────────────────────────────────────────
  {
    id: "claude-fable-5.2",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Fable 5.2",
    sizeClass: "flagship",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 10.0,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3
    },
    pricingUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    sourceDate: CHECKED_DATE,
    notes: "5-min default cache write 1.25x; cache read 0.025x."
  },
  {
    id: "claude-opus-5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Opus 5.5",
    sizeClass: "flagship",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 5.0,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3
    },
    pricingUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    sourceDate: CHECKED_DATE,
    notes: "5-min default cache write 1.25x; cache read 0.05x."
  },
  {
    id: "claude-sonnet-5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Sonnet 5.5",
    sizeClass: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 2,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 2
    },
    pricingUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "claude-haiku-5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Haiku 5.5",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 1,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    sourceDate: CHECKED_DATE,
    notes: "Applies to prompts <= 100K tokens ($0.50/$2.50 above 100K)."
  },

  // ── Google (Gemini) ──────────────────────────────────────────────────────
  {
    id: "gemini-4-carbon",
    provider: "google",
    providerLabel: "Google (Gemini)",
    name: "Gemini 4 Carbon",
    sizeClass: "flagship",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    cacheReadPer1M: 0.4,
    cacheWritePer1M: 4.0,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3
    },
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    sourceDate: CHECKED_DATE,
    notes: "Implicit caching avoids separate hourly storage fee."
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    providerLabel: "Google (Gemini)",
    name: "Gemini 4 Hydrogen",
    sizeClass: "mid",
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cacheReadPer1M: 0.075,
    cacheWritePer1M: 1.5,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 2,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 2
    },
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    providerLabel: "Google (Gemini)",
    name: "Gemini 3.1 Flash-Lite",
    sizeClass: "small",
    inputPer1M: 0.25,
    outputPer1M: 1.5,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.25,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 1,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    sourceDate: CHECKED_DATE,
    notes: "90% implicit cache discount conservative estimate for 3.x family."
  },

  // ── Mistral AI ───────────────────────────────────────────────────────────
  {
    id: "mistral-large-4",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Mistral Large 4",
    sizeClass: "flagship",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadPer1M: 0.07,
    cacheWritePer1M: 0.7,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 2,
      rag_qa: 3,
      agentic_multistep: 2
    },
    pricingUrl: "https://mistral.ai/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Mistral Small 4",
    sizeClass: "mid",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.015,
    cacheWritePer1M: 0.15,
    minCacheTokens: 1024,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    tierByTask: {
      chat: 2,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 1,
      rag_qa: 2,
      agentic_multistep: 1
    },
    pricingUrl: "https://mistral.ai/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "ministral-3b",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Ministral 3B",
    sizeClass: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.1,
    cacheReadPer1M: null,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 1,
      classification_extraction: 1,
      summarisation: 1,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://mistral.ai/pricing",
    sourceDate: CHECKED_DATE
  },

  // ── DeepSeek (Peak / Off-Peak billing profiles) ──────────────────────────
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek V4 Pro (Peak)",
    sizeClass: "flagship",
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cacheReadPer1M: 0.044,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 3,
      classification_extraction: 3,
      summarisation: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multistep: 3
    },
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    sourceDate: CHECKED_DATE,
    notes: "Peak UTC window; off-peak is 50% lower ($0.66/$1.98). No separate Batch API."
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek Flash (Peak)",
    sizeClass: "mid",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cacheReadPer1M: 0.006,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 2,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 2
    },
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "deepseek-flash-offpeak",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek Flash (Off-Peak)",
    sizeClass: "small",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.003,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 2,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 1,
      rag_qa: 2,
      agentic_multistep: 1
    },
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    sourceDate: CHECKED_DATE,
    notes: "Same DeepSeek V4.1 Flash model scheduled outside 01–04 & 06–10 UTC Mon–Fri."
  },

  // ── Together AI (Hosted Open-Weight Llama) ───────────────────────────────
  {
    id: "llama-3.3-70b-instruct",
    provider: "together",
    providerLabel: "Together AI (Open-Weight)",
    name: "Llama 3.3 70B Instruct",
    sizeClass: "flagship",
    inputPer1M: 0.88,
    outputPer1M: 0.88,
    cacheReadPer1M: null,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 2,
      classification_extraction: 2,
      summarisation: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multistep: 1
    },
    pricingUrl: "https://www.together.ai/pricing",
    sourceDate: CHECKED_DATE,
    notes: "Hosted open-weight reference rate; Groq gated Llama to Enterprise."
  },
  {
    id: "llama-3.1-8b-turbo",
    provider: "together",
    providerLabel: "Together AI (Open-Weight)",
    name: "Llama 3.1 8B Turbo",
    sizeClass: "mid",
    inputPer1M: 0.18,
    outputPer1M: 0.18,
    cacheReadPer1M: null,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 1,
      classification_extraction: 1,
      summarisation: 1,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://www.together.ai/pricing",
    sourceDate: CHECKED_DATE
  },
  {
    id: "llama-3.2-3b-instruct",
    provider: "together",
    providerLabel: "Together AI (Open-Weight)",
    name: "Llama 3.2 3B Instruct",
    sizeClass: "small",
    inputPer1M: 0.06,
    outputPer1M: 0.06,
    cacheReadPer1M: null,
    cacheWritePer1M: null,
    minCacheTokens: 0,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    tierByTask: {
      chat: 1,
      classification_extraction: 1,
      summarisation: 1,
      code_generation: 1,
      rag_qa: 1,
      agentic_multistep: 1
    },
    pricingUrl: "https://www.together.ai/pricing",
    sourceDate: CHECKED_DATE
  }
];

export const MODEL_MAP = new Map<string, ModelDef>(
  MODEL_CATALOG.map((m) => [m.id, m])
);

export function getModelOrThrow(modelId: string): ModelDef {
  const model = MODEL_MAP.get(modelId);
  if (!model) {
    throw new Error(`Unknown model ID: ${modelId}`);
  }
  return model;
}
