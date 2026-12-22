import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/lib/report-store";
import { formatUsd } from "@/lib/defaults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  const publicReport = id ? await getPublicReportById(id) : null;

  const currentMonthly = publicReport?.report.totals.currentMonthlyCost ?? null;
  const optimizedMonthly = publicReport?.report.totals.optimizedListCost ?? null;
  const annualSaving = publicReport?.report.totals.totalAnnualListSaving ?? null;
  const linesCount = publicReport?.workloads.length ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0f172a 0%, #0f2a3a 60%, #0f766e 100%)",
          color: "#ffffff",
          padding: "60px 68px",
          fontFamily: "system-ui, -apple-system, sans-serif"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                background: "#10b981",
                color: "#022c22",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "24px"
              }}
            >
              T
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.5px" }}>
                TokenTrim
              </span>
              <span style={{ fontSize: "14px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1.5px" }}>
                by Meterline
              </span>
            </div>
          </div>
          <span
            style={{
              background: "rgba(16, 185, 129, 0.16)",
              border: "1px solid rgba(52, 211, 153, 0.5)",
              color: "#a7f3d0",
              padding: "8px 18px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 600
            }}
          >
            {publicReport ? `${linesCount} LLM workload${linesCount === 1 ? "" : "s"} audited` : "Free LLM Cost Audit"}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <span style={{ fontSize: "24px", color: "#cbd5e1", fontWeight: 500 }}>
            {publicReport ? "Projected Annual List Savings" : "Cut your LLM bill before your next invoice hits."}
          </span>
          <span style={{ fontSize: annualSaving !== null ? "104px" : "64px", fontWeight: 800, color: "#34d399", letterSpacing: "-2px", lineHeight: 1 }}>
            {annualSaving !== null ? `${formatUsd(annualSaving, 0)}/yr` : "TokenTrim Audit"}
          </span>
          {currentMonthly !== null && optimizedMonthly !== null ? (
            <div style={{ display: "flex", gap: "28px", fontSize: "26px", color: "#e2e8f0", marginTop: "8px" }}>
              <span>Current: {formatUsd(currentMonthly, 0)}/mo</span>
              <span style={{ color: "#64748b" }}>→</span>
              <span style={{ color: "#6ee7b7", fontWeight: 700 }}>
                Optimized: {formatUsd(optimizedMonthly, 0)}/mo
              </span>
            </div>
          ) : (
            <span style={{ fontSize: "24px", color: "#cbd5e1" }}>
              6 providers · Prompt caching · Batch pricing · Hybrid routing
            </span>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "18px", color: "#94a3b8" }}>
          <span>Deterministic math · Zero double-counting · Email &amp; company stripped</span>
          <span>tokentrim · Meterline</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
