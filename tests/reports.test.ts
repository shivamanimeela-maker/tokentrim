import { describe, expect, it } from "vitest";
import { calculateCostReport } from "../src/lib/cost-engine";
import { toPublicReport, type StoredReport } from "../src/lib/sanitize";
import { LeadRequestSchema } from "../src/lib/schema";
import type { WorkloadLine } from "../src/lib/types";

const SAMPLE_LINES: WorkloadLine[] = [
  {
    id: "chat-1",
    label: "Support assistant",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0
  }
];

describe("Report Privacy & Lead Validation", () => {
  it("T20: strips email, companyName, role, and spendBand from public report payload", () => {
    const stored: StoredReport = {
      id: "abc12345",
      createdAt: "2026-12-22T10:00:00.000Z",
      email: "founder@secret-startup.io",
      companyName: "Secret Startup Inc",
      role: "CTO",
      spendBand: "$10k–$50k",
      workloads: SAMPLE_LINES,
      report: calculateCostReport(SAMPLE_LINES)
    };
    const pub = toPublicReport(stored);
    const serialized = JSON.stringify(pub);

    expect(serialized).not.toContain("founder@secret-startup.io");
    expect(serialized).not.toContain("Secret Startup Inc");
    expect(serialized).not.toContain("CTO");
    expect(serialized).not.toContain("$10k–$50k");
    expect(pub.id).toBe("abc12345");
    expect(pub.report.totals.currentMonthlyCost).toBeGreaterThan(0);
  });

  it("T21: accepts valid lead form submissions with optional private fields", () => {
    const res = LeadRequestSchema.safeParse({
      email: "eng@example.com",
      companyName: "Example Co",
      spendBand: "$2k–$10k",
      workloads: SAMPLE_LINES
    });
    expect(res.success).toBe(true);
  });

  it("T22: rejects invalid email addresses and empty workload arrays", () => {
    expect(
      LeadRequestSchema.safeParse({ email: "not-an-email", workloads: SAMPLE_LINES }).success
    ).toBe(false);
    expect(
      LeadRequestSchema.safeParse({ email: "eng@example.com", workloads: [] }).success
    ).toBe(false);
  });
});
