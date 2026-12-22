import { describe, expect, it } from "vitest";
import {
  computeActualGeminiUsd,
  estimateGeminiCallUsd,
  parseAndValidateIntake,
  stripCodeFences
} from "../src/lib/intake-parser";
import { MAX_INTAKE_CHARS } from "../src/lib/intake-prompt";
import { createDailySpendGuard, createRateLimiter } from "../src/lib/rate-limit";

const VALID_JSON = JSON.stringify({
  lines: [
    {
      id: "support-bot",
      label: "Support bot",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 40000,
      avgInputTokens: 2000,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0,
      inferredFields: ["modelId", "avgInputTokens", "avgOutputTokens"]
    }
  ],
  assumptionsNote: "Mapped GPT-4-class to GPT-6.3 Astra."
});

describe("Plain-English Intake Parser & Safety Guards", () => {
  it("T13: strips accidental markdown JSON code fences before parsing", () => {
    const fenced = "```json\n" + VALID_JSON + "\n```";
    expect(stripCodeFences(fenced)).toBe(VALID_JSON);
    const parsed = parseAndValidateIntake(fenced);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.lines[0]?.inferredFields).toContain("modelId");
    }
  });

  it("T14: rejects empty or malformed JSON cleanly with fallback error message", () => {
    expect(parseAndValidateIntake("").ok).toBe(false);
    expect(parseAndValidateIntake("{not valid json").ok).toBe(false);
  });

  it("T15: rejects hallucinated models and provider mismatches from LLM output", () => {
    const bad = JSON.stringify({
      lines: [
        {
          id: "x",
          label: "Bad model",
          provider: "openai",
          modelId: "gpt-4o-nonexistent",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0,
          batchableShare: 0
        }
      ]
    });
    const res = parseAndValidateIntake(bad);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain("not in the supported catalog");
    }
  });

  it("T16: deduplicates repeated line IDs returned by the LLM", () => {
    const dup = JSON.stringify({
      lines: [
        {
          id: "job",
          label: "Job A",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0,
          batchableShare: 0
        },
        {
          id: "job",
          label: "Job B",
          provider: "anthropic",
          modelId: "claude-opus-5.5",
          requestsPerMonth: 2000,
          avgInputTokens: 800,
          avgOutputTokens: 100,
          taskType: "summarisation",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0,
          batchableShare: 1
        }
      ]
    });
    const res = parseAndValidateIntake(dup);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.lines[0]?.id).toBe("job");
      expect(res.data.lines[1]?.id).toBe("job-2");
    }
  });

  it("T17: enforces per-IP sliding-window rate limit and resets after window", () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60_000 });
    expect(limiter.check("1.2.3.4", 1000).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", 2000).allowed).toBe(true);
    const blocked = limiter.check("1.2.3.4", 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    // Different IP still allowed
    expect(limiter.check("5.6.7.8", 3000).allowed).toBe(true);
    // Original IP unblocked after window elapses
    expect(limiter.check("1.2.3.4", 65_000).allowed).toBe(true);
  });

  it("T18: enforces hard $5/day spend cap, settles actual usage, and rolls over at UTC midnight", () => {
    const guard = createDailySpendGuard(5);
    const day1 = new Date("2026-12-22T12:00:00Z");
    const day2 = new Date("2026-12-23T00:05:00Z");

    const r1 = guard.reserve(4.5, day1);
    expect(r1.allowed).toBe(true);
    const blocked = guard.reserve(1.0, day1);
    expect(blocked.allowed).toBe(false);
    expect(blocked.snapshot.spentUsd).toBeCloseTo(4.5, 4);

    // Settle down to actual cost of $0.01
    const settled = guard.settle(4.5, 0.01, day1);
    expect(settled.spentUsd).toBeCloseTo(0.01, 4);
    expect(guard.reserve(1.0, day1).allowed).toBe(true);

    // Rollover clears daily counter
    const rolled = guard.getSnapshot(day2);
    expect(rolled.spentUsd).toBe(0);
    expect(rolled.calls).toBe(0);
  });

  it("T19: computes positive conservative cost estimate and enforces max intake length", () => {
    expect(MAX_INTAKE_CHARS).toBe(2000);
    const est = estimateGeminiCallUsd(3000, 1200);
    const actual = computeActualGeminiUsd(1000, 300);
    expect(est).toBeGreaterThan(actual);
    expect(actual).toBeGreaterThan(0);
  });
});
