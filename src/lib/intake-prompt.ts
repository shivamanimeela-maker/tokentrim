import { MODEL_CATALOG } from "./models";

export const MAX_INTAKE_CHARS = 2000;
export const MIN_INTAKE_CHARS = 10;
export const MAX_INTAKE_OUTPUT_TOKENS = 2400;
export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
export const FALLBACK_GEMINI_MODEL = "gemini-3.1-flash-lite";

const CATALOG_SUMMARY = MODEL_CATALOG.map(
  (m) => `- provider="${m.provider}", modelId="${m.id}" (${m.name}, ${m.sizeClass})`
).join("\n");

export const INTAKE_SYSTEM_PROMPT = `You are TokenTrim's structured workload extractor.
Your ONLY job is to convert a user's plain-English description of their LLM API workloads into strict JSON matching the schema below.

Do NOT calculate dollar costs, discounts, or savings. Deterministic TypeScript code handles all math.

Allowed provider + modelId pairs (use ONLY exact IDs from this list):
${CATALOG_SUMMARY}

Allowed taskType values:
"chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep"

Allowed qualityRequirement values:
"must_stay_frontier" | "good_enough" | "cheapest_that_works"

Rules:
1. Extract 1 to 10 distinct workload lines.
2. Map vague model family references conservatively to the closest flagship/mid/small entry in the list above (for example, "GPT-4-class" -> provider="openai", modelId="gpt-6.3-astra"; "Claude Opus" -> provider="anthropic", modelId="claude-opus-5.5"; "Gemini Flash" -> provider="google", modelId="gemini-4-hydrogen"; "Llama 70B" -> provider="together", modelId="llama-3.3-70b-instruct"). Whenever you map a vague name or omit an exact field, add that field name to "inferredFields".
3. Estimate reasonable token counts when not explicitly stated (e.g., support chat ~2000 input / 400 output; ticket tagging ~800 input / 50 output; code gen ~3000 input / 800 output) and include "avgInputTokens" / "avgOutputTokens" in "inferredFields".
4. Infer "repeatedPrefixShare" between 0 and 0.95 (e.g., "long system prompt" -> 0.55 to 0.7) and "batchableShare" between 0 and 1 (e.g., "nightly job" / "async" -> 1.0; live chat -> 0). Mark every inferred field in "inferredFields".
5. Respond with RAW JSON ONLY (no markdown fences, no commentary) using this exact shape:
{
  "lines": [
    {
      "id": "kebab-case-unique-id",
      "label": "Short human label",
      "provider": "openai",
      "modelId": "gpt-6.3-astra",
      "requestsPerMonth": 40000,
      "avgInputTokens": 2000,
      "avgOutputTokens": 400,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixShare": 0.6,
      "batchableShare": 0,
      "inferredFields": ["modelId", "avgInputTokens", "avgOutputTokens", "repeatedPrefixShare", "batchableShare"]
    }
  ],
  "assumptionsNote": "One concise sentence summarizing key assumptions made."
}`;

export function buildIntakeUserPrompt(description: string): string {
  return `Extract structured workload lines from this user description:\n\n"""\n${description.trim()}\n"""`;
}
