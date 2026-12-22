import { MODEL_MAP } from "./models";
import { IntakeResponseSchema, type ValidatedIntakeResponse } from "./schema";
import { DEFAULT_GEMINI_MODEL } from "./intake-prompt";

export type IntakeParseResult =
  | { ok: true; data: ValidatedIntakeResponse }
  | { ok: false; error: string };

/**
 * Removes accidental ```json ... ``` wrappers that LLMs occasionally emit
 * even when responseMimeType is set to application/json.
 */
export function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match && match[1] ? match[1].trim() : trimmed;
}

/**
 * Parses raw LLM text, validates against IntakeResponseSchema (Zod),
 * and ensures every workload line has a unique ID.
 */
export function parseAndValidateIntake(rawText: string): IntakeParseResult {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: "LLM returned an empty response." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripCodeFences(rawText));
  } catch {
    return { ok: false, error: "LLM response was not valid JSON." };
  }

  const result = IntakeResponseSchema.safeParse(parsedJson);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const detail = firstIssue
      ? `${firstIssue.path.join(".") || "root"}: ${firstIssue.message}`
      : "Schema validation failed.";
    return { ok: false, error: `Invalid workload structure (${detail}).` };
  }

  const seenIds = new Set<string>();
  const dedupedLines = result.data.lines.map((line, index) => {
    let uniqueId = line.id.trim() || `line-${index + 1}`;
    let counter = 2;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${line.id}-${counter}`;
      counter += 1;
    }
    seenIds.add(uniqueId);
    return { ...line, id: uniqueId };
  });

  return {
    ok: true,
    data: {
      lines: dedupedLines,
      assumptionsNote: result.data.assumptionsNote
    }
  };
}

/**
 * Conservative USD cost estimate for a single Gemini intake call using
 * verified catalog pricing (falls back to gemini-4-hydrogen rate).
 */
export function estimateGeminiCallUsd(
  inputChars: number,
  outputTokens: number,
  modelId: string = DEFAULT_GEMINI_MODEL
): number {
  const model = MODEL_MAP.get(modelId) ?? MODEL_MAP.get(DEFAULT_GEMINI_MODEL);
  const inputRate = model?.inputPer1M ?? 1.5;
  const outputRate = model?.outputPer1M ?? 7.5;
  // Conservative ~3 chars/token for system + user text
  const estInputTokens = Math.ceil(inputChars / 3);
  return (estInputTokens / 1_000_000) * inputRate + (outputTokens / 1_000_000) * outputRate;
}

export function computeActualGeminiUsd(
  promptTokens: number,
  candidateTokens: number,
  modelId: string = DEFAULT_GEMINI_MODEL
): number {
  const model = MODEL_MAP.get(modelId) ?? MODEL_MAP.get(DEFAULT_GEMINI_MODEL);
  const inputRate = model?.inputPer1M ?? 1.5;
  const outputRate = model?.outputPer1M ?? 7.5;
  return (
    (Math.max(0, promptTokens) / 1_000_000) * inputRate +
    (Math.max(0, candidateTokens) / 1_000_000) * outputRate
  );
}
