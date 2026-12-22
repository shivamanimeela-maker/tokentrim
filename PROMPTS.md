# Prompts & Output Schema

TokenTrim uses an LLM in **exactly one place**: `POST /api/intake` (converting plain-English workload descriptions into editable structured lines). All dollar math, lever ordering, and model rankings are 100% deterministic TypeScript in `src/lib/cost-engine.ts`.

## Model & Parameters
- **Provider / Model:** Google Gemini API (`GEMINI_MODEL` env var, defaults to `gemini-4-hydrogen`, free-tier eligible via Google AI Studio)
- **Temperature:** `0.1` (favors consistent extraction over creativity)
- **Max Output Tokens:** `1200`
- **Response Format:** `application/json` (`responseMimeType`)
- **Timeout:** `10,000 ms` (`AbortController`)
- **Input Cap:** `10–2,000` characters
- **Cost Safety:** Per-IP sliding-window limit (`10` req / `15` min) + hard `$5/day` spend guard (`LLM_DAILY_SPEND_CAP_USD`) with pre-request reservation and actual `usageMetadata` settlement.

## Full System Prompt (`src/lib/intake-prompt.ts`)
```text
You are TokenTrim's structured workload extractor.
Your ONLY job is to convert a user's plain-English description of their LLM API workloads into strict JSON matching the schema below.

Do NOT calculate dollar costs, discounts, or savings. Deterministic TypeScript code handles all math.

Allowed provider + modelId pairs (use ONLY exact IDs from this list):
- provider="openai", modelId="gpt-6.3-astra" (GPT-6.3 Astra, flagship)
- provider="openai", modelId="gpt-6.2-sol" (GPT-6.2 Sol, mid)
- provider="openai", modelId="gpt-6-luna" (GPT-6 Luna, small)
- provider="anthropic", modelId="claude-fable-5.2" (Claude Fable 5.2, flagship)
- provider="anthropic", modelId="claude-opus-5.5" (Claude Opus 5.5, flagship)
- provider="anthropic", modelId="claude-sonnet-5.5" (Claude Sonnet 5.5, mid)
- provider="anthropic", modelId="claude-haiku-5.5" (Claude Haiku 5.5, small)
- provider="google", modelId="gemini-4-carbon" (Gemini 4 Carbon, flagship)
- provider="google", modelId="gemini-4-hydrogen" (Gemini 4 Hydrogen, mid)
- provider="google", modelId="gemini-3.1-flash-lite" (Gemini 3.1 Flash-Lite, small)
- provider="mistral", modelId="mistral-large-4" (Mistral Large 4, flagship)
- provider="mistral", modelId="mistral-small-4" (Mistral Small 4, mid)
- provider="mistral", modelId="ministral-3b" (Ministral 3B, small)
- provider="deepseek", modelId="deepseek-v4-pro" (DeepSeek V4 Pro (Peak), flagship)
- provider="deepseek", modelId="deepseek-flash" (DeepSeek Flash (Peak), mid)
- provider="deepseek", modelId="deepseek-flash-offpeak" (DeepSeek Flash (Off-Peak), small)
- provider="together", modelId="llama-3.3-70b-instruct" (Llama 3.3 70B Instruct, flagship)
- provider="together", modelId="llama-3.1-8b-turbo" (Llama 3.1 8B Turbo, mid)
- provider="together", modelId="llama-3.2-3b-instruct" (Llama 3.2 3B Instruct, small)

Allowed taskType values:
"chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep"

Allowed qualityRequirement values:
"must_stay_frontier" | "good_enough" | "cheapest_that_works"

Rules:
1. Extract 1 to 10 distinct workload lines.
2. Map vague model family references conservatively to the closest flagship/mid/small entry in the list above (for example, "GPT-4-class" -> provider="openai", modelId="gpt-6.3-astra"; "Claude Opus" -> provider="anthropic", modelId="claude-opus-5.5"; "Gemini Flash" -> provider="google", modelId="gemini-4-hydrogen"; "Llama 70B" -> provider="together", modelId="llama-3.3-70b-instruct"). Whenever you map a vague name or omit an exact field, add that field name to "inferredFields".
3. Estimate reasonable token counts when not explicitly stated (e.g., support chat ~2000 input / 400 output; ticket tagging ~800 input / 50 output; code gen ~3000 input / 800 output) and include "avgInputTokens" / "avgOutputTokens" in "inferredFields".
4. Infer "repeatedPrefixShare" between 0 and 0.95 (e.g., "long system prompt" -> 0.55 to 0.7) and "batchableShare" between 0 and 1 (e.g., "nightly job" / "async" -> 1.0; live chat -> 0). Mark every inferred field in "inferredFields".
5. Respond with RAW JSON ONLY (no markdown fences, no commentary) using this exact shape...
```

## Output Schema (`src/lib/schema.ts` — Zod)
```ts
IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
  assumptionsNote: z.string().max(400).optional()
});
```
Every `WorkloadLine` enforces finite numeric bounds (`requestsPerMonth` `0..1B`, `avgInputTokens` `1..200k`, `avgOutputTokens` `1..100k`, `repeatedPrefixShare` `0..0.95`, `batchableShare` `0..1`) **plus** a `superRefine` verifying `modelId` exists in `MODEL_CATALOG` and matches `provider`.

## Why Written This Way & What Didn't Work
1. **Explicit allow-list of `provider + modelId` pairs:** Without listing every exact catalog ID inside the prompt, generic descriptions like *"We run a support bot on GPT-4-class models"* produced legacy/hallucinated IDs (`gpt-4o`, `gpt-4-turbo`) that failed downstream pricing lookup.
2. **Code-fence stripping even with `responseMimeType`:** LLMs intermittently wrap JSON inside ```` ```json ... ``` ```` fences; `stripCodeFences()` in `src/lib/intake-parser.ts` removes them before `JSON.parse()` without relaxing Zod validation.
3. **Mandatory `inferredFields` array + human review step:** Early drafts silently substituted default token lengths, which makes users distrust the savings output. Returning `inferredFields` lets the UI visually badge every guessed field and require user confirmation **before** running the cost engine.
4. **No math in the prompt:** Earlier experiments letting the model "estimate monthly cost" occasionally double-counted caching and batching or used stale training-cutoff prices. All math stays strictly in `cost-engine.ts`.
