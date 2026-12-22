import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildIntakeUserPrompt,
  DEFAULT_GEMINI_MODEL,
  FALLBACK_GEMINI_MODEL,
  INTAKE_SYSTEM_PROMPT,
  MAX_INTAKE_CHARS,
  MAX_INTAKE_OUTPUT_TOKENS,
  MIN_INTAKE_CHARS
} from "@/lib/intake-prompt";
import {
  computeActualGeminiUsd,
  estimateGeminiCallUsd,
  parseAndValidateIntake
} from "@/lib/intake-parser";
import {
  createDailySpendGuard,
  createRateLimiter,
  getClientIp
} from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RequestBodySchema = z.object({
  description: z
    .string()
    .trim()
    .min(MIN_INTAKE_CHARS, `Please write at least ${MIN_INTAKE_CHARS} characters describing your workload.`)
    .max(MAX_INTAKE_CHARS, `Please keep your description under ${MAX_INTAKE_CHARS} characters.`)
});

// 10 intake requests per 15 minutes per IP
const intakeLimiter = createRateLimiter({
  maxRequests: 10,
  windowMs: 15 * 60 * 1000
});

// Hard daily USD cap ($5/day default per assignment constraint)
const parsedCap = Number(process.env.LLM_DAILY_SPEND_CAP_USD);
const dailySpendCapUsd = Number.isFinite(parsedCap) && parsedCap > 0 ? parsedCap : 5;
const spendGuard = createDailySpendGuard(dailySpendCapUsd);

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string; thought?: boolean }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };
}

function buildGenerationConfig(modelId: string): Record<string, unknown> {
  const base: Record<string, unknown> = {
    maxOutputTokens: MAX_INTAKE_OUTPUT_TOKENS,
    responseMimeType: "application/json"
  };
  if (modelId.startsWith("gemini-4-")) {
    // Gemini 4 models think at HIGH by default and ignore custom temperature;
    // LOW keeps extraction fast and prevents thinking tokens exhausting output budget.
    base.thinkingConfig = { thinkingLevel: "LOW" };
  } else {
    base.temperature = 0.1;
  }
  return base;
}

function extractCandidateText(payload: GeminiApiResponse): string {
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text ?? "")
    .join("");
}

export async function POST(request: Request) {
  // 1. Validate request payload before consuming rate-limit/spend budget
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { fallback: true, reason: "invalid_body", message: "Request body must be valid JSON. Use the manual form below." },
      { status: 400 }
    );
  }

  const parsedBody = RequestBodySchema.safeParse(body);
  if (!parsedBody.success) {
    const msg = parsedBody.error.issues[0]?.message ?? "Invalid workload description.";
    return NextResponse.json(
      { fallback: false, reason: "validation_error", message: msg },
      { status: 400 }
    );
  }

  // 2. Check whether AI intake is configured (tool must still work with AI turned off)
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        fallback: true,
        reason: "ai_disabled",
        message: "AI intake is turned off on this deployment (missing GEMINI_API_KEY). Enter your workload manually below."
      },
      { status: 503 }
    );
  }

  // 3. Per-IP sliding-window rate limit
  const ip = getClientIp(request);
  const limit = intakeLimiter.check(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        reason: "rate_limited",
        message: `Rate limit reached for AI intake. Try again in ${limit.retryAfterSeconds}s or edit the manual form below.`
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) }
      }
    );
  }

  // 4. Hard daily spend cap reservation
  const modelId = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const userPrompt = buildIntakeUserPrompt(parsedBody.data.description);
  const estimatedUsd = estimateGeminiCallUsd(
    INTAKE_SYSTEM_PROMPT.length + userPrompt.length,
    MAX_INTAKE_OUTPUT_TOKENS,
    modelId
  );
  const reservation = spendGuard.reserve(estimatedUsd);
  if (!reservation.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        reason: "daily_cap_reached",
        message: "Today's free AI intake budget ($5/day cap) has been reached. Please enter your workload manually below — the cost engine runs 100% locally."
      },
      { status: 429 }
    );
  }

  // 5. Call Gemini REST API (x-goog-api-key header, automatic fallback on 503/429/empty)
  const candidates = Array.from(new Set([modelId, FALLBACK_GEMINI_MODEL]));
  let lastStatus: number | null = null;
  let lastEmpty = false;
  let lastError: unknown = null;

  for (let i = 0; i < candidates.length; i += 1) {
    const activeModel = candidates[i]!;
    const hasNext = i < candidates.length - 1;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9_000);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent`;
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: buildGenerationConfig(activeModel)
        })
      });

      if (!upstream.ok) {
        lastStatus = upstream.status;
        if (hasNext && (upstream.status === 503 || upstream.status === 429 || upstream.status === 404)) {
          continue;
        }
        spendGuard.release(estimatedUsd);
        return NextResponse.json(
          {
            fallback: true,
            reason: "upstream_error",
            message: `Gemini API returned HTTP ${upstream.status}. Falling back to the manual form.`
          },
          { status: 502 }
        );
      }

      const payload = (await upstream.json()) as GeminiApiResponse;
      const rawText = extractCandidateText(payload);
      const promptTokens = payload.usageMetadata?.promptTokenCount;
      const outputTokens = payload.usageMetadata?.candidatesTokenCount;

      if (typeof promptTokens === "number" && typeof outputTokens === "number") {
        const actualUsd = computeActualGeminiUsd(promptTokens, outputTokens, activeModel);
        spendGuard.settle(estimatedUsd, actualUsd);
      }

      if (!rawText.trim() && hasNext) {
        lastEmpty = true;
        continue;
      }

      const validated = parseAndValidateIntake(rawText);
      if (!validated.ok) {
        return NextResponse.json(
          {
            fallback: true,
            reason: "invalid_llm_output",
            message: `${validated.error} Falling back to the manual form so no inaccurate numbers are used.`
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        fallback: false,
        lines: validated.data.lines,
        assumptionsNote: validated.data.assumptionsNote ?? null,
        modelUsed: activeModel
      });
    } catch (err) {
      lastError = err;
      if (hasNext) continue;
    } finally {
      clearTimeout(timeout);
    }
  }

  spendGuard.release(estimatedUsd);
  const isAbort = lastError instanceof Error && lastError.name === "AbortError";
  return NextResponse.json(
    {
      fallback: true,
      reason: isAbort ? "timeout" : lastEmpty ? "invalid_llm_output" : "upstream_error",
      message: isAbort
        ? "AI intake timed out. Falling back to the manual form below."
        : lastStatus
          ? `Gemini API returned HTTP ${lastStatus}. Falling back to the manual form.`
          : "Could not reach Gemini API right now. Falling back to the manual form below."
    },
    { status: isAbort ? 504 : 502 }
  );
}
