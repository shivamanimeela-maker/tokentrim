import type { CostReport, WorkloadLine } from "./types";

export interface StoredReport {
  id: string;
  createdAt: string;
  email: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
  workloads: WorkloadLine[];
  report: CostReport;
}

/**
 * Public representation strictly strips PII (email, companyName, role, spendBand).
 * Used by both /r/[id] and /api/og so private lead data can never leak into shared URLs.
 */
export interface PublicReport {
  id: string;
  createdAt: string;
  workloads: WorkloadLine[];
  report: CostReport;
}

export function toPublicReport(stored: StoredReport): PublicReport {
  return {
    id: stored.id,
    createdAt: stored.createdAt,
    workloads: stored.workloads,
    report: stored.report
  };
}
