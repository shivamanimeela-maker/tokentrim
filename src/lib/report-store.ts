import crypto from "node:crypto";
import type { PublicReport, StoredReport } from "./sanitize";
import { toPublicReport } from "./sanitize";
import type { CostReport, WorkloadLine } from "./types";

export interface CreateReportInput {
  email: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
  workloads: WorkloadLine[];
  report: CostReport;
}

export interface SaveReportResult {
  id: string;
  storage: "supabase" | "memory_dev_fallback";
}

// Local dev fallback only when Supabase credentials are not configured.
// Production deployments should set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
const globalStore = globalThis as typeof globalThis & {
  __tokentrimReports?: Map<string, StoredReport>;
};

function getMemoryMap(): Map<string, StoredReport> {
  if (!globalStore.__tokentrimReports) {
    globalStore.__tokentrimReports = new Map<string, StoredReport>();
  }
  return globalStore.__tokentrimReports;
}

function generateReportId(): string {
  return crypto.randomBytes(6).toString("base64url");
}

function getSupabaseConfig(): { url: string; serviceKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey || url.includes("your-project")) return null;
  return { url, serviceKey };
}

function buildSupabaseHeaders(
  serviceKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    ...extra
  };
  // Legacy service_role JWTs expect Authorization: Bearer; newer sb_secret_
  // keys are opaque (non-JWT) and Supabase rejects them in Authorization.
  if (!serviceKey.startsWith("sb_")) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

export async function saveReport(input: CreateReportInput): Promise<SaveReportResult> {
  const id = generateReportId();
  const createdAt = new Date().toISOString();
  const record: StoredReport = {
    id,
    createdAt,
    email: input.email.trim().toLowerCase(),
    companyName: input.companyName?.trim() || undefined,
    role: input.role?.trim() || undefined,
    spendBand: input.spendBand?.trim() || undefined,
    workloads: input.workloads,
    report: input.report
  };

  const supa = getSupabaseConfig();
  if (supa) {
    const res = await fetch(`${supa.url}/rest/v1/reports`, {
      method: "POST",
      headers: buildSupabaseHeaders(supa.serviceKey, {
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      }),
      body: JSON.stringify({
        id: record.id,
        created_at: record.createdAt,
        email: record.email,
        company_name: record.companyName ?? null,
        role: record.role ?? null,
        spend_band: record.spendBand ?? null,
        workloads_json: record.workloads,
        report_json: record.report,
        current_monthly_usd: record.report.totals.currentMonthlyCost,
        monthly_saving_usd: record.report.totals.totalMonthlyListSaving,
        annual_saving_usd: record.report.totals.totalAnnualListSaving
      })
    });
    if (!res.ok) {
      let detail = "";
      try {
        const body = (await res.json()) as { code?: string; message?: string };
        detail = [body.code, body.message].filter(Boolean).join(": ");
      } catch {
        // Ignore non-JSON upstream bodies
      }
      throw new Error(
        detail
          ? `Supabase insert failed with HTTP ${res.status} (${detail})`
          : `Supabase insert failed with HTTP ${res.status}`
      );
    }
    return { id, storage: "supabase" };
  }

  getMemoryMap().set(id, record);
  return { id, storage: "memory_dev_fallback" };
}

export async function getPublicReportById(id: string): Promise<PublicReport | null> {
  if (!id || id.length > 32) return null;

  const supa = getSupabaseConfig();
  if (supa) {
    const res = await fetch(
      `${supa.url}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,workloads_json,report_json&limit=1`,
      {
        headers: buildSupabaseHeaders(supa.serviceKey),
        cache: "no-store"
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      id: string;
      created_at: string;
      workloads_json: WorkloadLine[];
      report_json: CostReport;
    }>;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      createdAt: row.created_at,
      workloads: row.workloads_json,
      report: row.report_json
    };
  }

  const stored = getMemoryMap().get(id);
  return stored ? toPublicReport(stored) : null;
}
