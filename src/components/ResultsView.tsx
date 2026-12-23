"use client";

import { ArrowRight, Bell, CheckCircle2, TrendingDown, Zap } from "lucide-react";
import type { CostReport, WorkloadLine } from "@/lib/types";
import { formatUsd } from "@/lib/defaults";
import { MODEL_MAP } from "@/lib/models";
import { LeverChart } from "./LeverChart";
import { SaveReportForm } from "./SaveReportForm";

interface ResultsViewProps {
  report: CostReport;
  workloads?: WorkloadLine[];
  showSaveForm?: boolean;
}

function fmtKpi(value: number): string {
  return formatUsd(value, Math.abs(value) > 0 && Math.abs(value) < 100 ? 2 : 0);
}

function fmtRate(rate: number): string {
  return `$${rate > 0 && rate < 0.05 ? rate.toFixed(3) : rate.toFixed(2)}`;
}

function tierBadge(tier: 1 | 2 | 3) {
  if (tier === 3) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
        Tier 3 · Frontier
      </span>
    );
  }
  if (tier === 2) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800 ring-1 ring-teal-200">
        Tier 2 · Mid
      </span>
    );
  }
  return (
    <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
      Tier 1 · Small
    </span>
  );
}

export function ResultsView({ report, workloads = [], showSaveForm = true }: ResultsViewProps) {
  const { totals, flags, lines } = report;
  const pctSaved =
    totals.currentMonthlyCost > 0
      ? Math.round((totals.totalMonthlyListSaving / totals.currentMonthlyCost) * 100)
      : 0;

  return (
    <div className="space-y-5" aria-live="polite">
      {/* Big Headline KPI Cards */}
      <section aria-label="Cost optimization headline summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current monthly spend
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            {fmtKpi(totals.currentMonthlyCost)}
          </p>
          <p className="mt-1 text-xs text-slate-600">Published list token pricing</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Optimized monthly (list)
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-bold tracking-tight text-teal-700">
            {fmtKpi(totals.optimizedListCost)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {pctSaved > 0 ? `${pctSaved}% lower before committed discount` : "Already near lowest tier"}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Annual list savings
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-bold tracking-tight text-emerald-900">
            {fmtKpi(totals.totalAnnualListSaving)}
          </p>
          <p className="tabular-nums mt-1 text-xs font-medium text-emerald-800">
            +{fmtKpi(totals.meterlineDiscountSaving * 12)}/yr with Meterline (-20%)
          </p>
        </div>
      </section>

      {/* Conditional Honesty / High-Savings Meterline Banner */}
      {flags.highSavings ? (
        <section className="rounded-xl border border-slate-900 bg-slate-900 p-5 text-white shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                High-Savings Opportunity Detected (&gt;$1,000/mo)
              </div>
              <h3 className="text-lg font-semibold">
                Save {formatUsd(totals.totalMonthlyListSaving + totals.meterlineDiscountSaving, 0)}/mo with Meterline committed capacity
              </h3>
              <p className="text-sm text-slate-300">
                Layer a flat 20% Meterline committed discount on top of routing, caching, and batching — bringing your bill from{" "}
                <strong className="tabular-nums text-white">{formatUsd(totals.currentMonthlyCost, 0)}</strong> to{" "}
                <strong className="tabular-nums text-emerald-300">{formatUsd(totals.meterlineMonthlyCost, 0)}/mo</strong>.
              </p>
            </div>
            <a
              href="#save-report"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              Book Meterline review
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>
      ) : null}

      {flags.alreadyEfficient ? (
        <section className="rounded-xl border border-teal-200 bg-teal-50 p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Already Lean (&lt;$50/mo savings available)
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Your stack is already cost-efficient — we won&apos;t invent savings.
              </h3>
              <p className="text-sm text-slate-700">
                Leave your email and we&apos;ll notify you when price-drop alerts launch for these exact models.
              </p>
            </div>
            <a
              href="#save-report"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-teal-700 bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              Price-drop alerts
            </a>
          </div>
        </section>
      ) : null}

      {/* Interactive Lever Contribution Chart */}
      <LeverChart totals={totals} />

      {/* Per-Line Breakdown & Top-3 Model Comparison */}
      <section aria-labelledby="breakdown-heading" className="space-y-4">
        <h3 id="breakdown-heading" className="text-base font-semibold text-slate-900">
          Per-Workload Breakdown &amp; Top 3 Model Options
        </h3>

        {lines.map((line) => (
          <article
            key={line.lineId}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900">{line.label}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-700">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                    {line.currentModelName}
                  </span>
                  <span className="tabular-nums font-medium">
                    ({formatUsd(line.currentMonthlyCost, 2)}/mo)
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono font-semibold text-teal-900">
                    {line.recommendedModelName}
                  </span>
                  <span className="tabular-nums font-semibold text-teal-800">
                    ({formatUsd(line.optimizedListCost, 2)}/mo list)
                  </span>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                Save {formatUsd(line.totalListSaving, 2)}/mo
              </div>
            </div>

            <p className="mt-2.5 text-sm text-slate-700">{line.reason}</p>
            <p className="mt-1.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Quick guide:</span>{" "}
              Tier 1 (Small) fits high-volume tagging &amp; simple chat; Tier 2 (Mid) balances quality &amp; cost for RAG/support; Tier 3 (Frontier) is best for complex reasoning &amp; hard edge cases.
            </p>

            {/* Mobile Card Layout (prevents horizontal table squishing on 375px screens) */}
            <div className="mt-4 space-y-2.5 sm:hidden">
              {line.topThreeOptions.map((opt) => {
                const def = MODEL_MAP.get(opt.modelId);
                return (
                  <div
                    key={opt.modelId}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-slate-900">{opt.modelName}</div>
                        <div className="text-[11px] text-slate-500">{opt.providerLabel}</div>
                      </div>
                      {tierBadge(opt.qualityTier)}
                    </div>
                    {def ? (
                      <div className="tabular-nums mt-1.5 text-[11px] font-mono text-slate-600">
                        {fmtRate(def.inputPer1M)} in / {fmtRate(def.outputPer1M)} out per 1M
                        {def.cacheReadPer1M !== null ? ` · cache ${fmtRate(def.cacheReadPer1M)}` : ""}
                        {def.batchDiscount === 0 ? " · no batch" : ""}
                      </div>
                    ) : null}
                    <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                      <span className="tabular-nums font-mono font-semibold text-slate-900">
                        {formatUsd(opt.monthlyCost, 2)}/mo
                      </span>
                      <span
                        className={`tabular-nums font-mono font-semibold ${
                          opt.deltaFromCurrent > 0 ? "text-emerald-700" : "text-slate-600"
                        }`}
                      >
                        {opt.deltaFromCurrent > 0 ? `-${formatUsd(opt.deltaFromCurrent, 2)}` : "$0.00"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">{opt.tradeOff}</p>
                  </div>
                );
              })}
            </div>

            {/* Desktop Top-3 Comparison Table */}
            <div className="mt-4 hidden overflow-x-auto rounded-lg border border-slate-200 sm:block">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Model &amp; Rate / 1M</th>
                    <th className="px-3 py-2 font-semibold">Quality Tier</th>
                    <th className="px-3 py-2 font-semibold text-right">Base Cost/mo</th>
                    <th className="px-3 py-2 font-semibold text-right">Delta vs Current</th>
                    <th className="px-3 py-2 font-semibold">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {line.topThreeOptions.map((opt) => {
                    const def = MODEL_MAP.get(opt.modelId);
                    return (
                      <tr key={opt.modelId} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2">
                          <div className="font-semibold text-slate-900">{opt.modelName}</div>
                          <div className="text-[11px] text-slate-500">{opt.providerLabel}</div>
                          {def ? (
                            <div className="tabular-nums mt-0.5 text-[11px] font-mono text-slate-600">
                              {fmtRate(def.inputPer1M)} in / {fmtRate(def.outputPer1M)} out
                              {def.cacheReadPer1M !== null ? ` · cache ${fmtRate(def.cacheReadPer1M)}` : ""}
                              {def.batchDiscount === 0 ? " · no batch" : ""}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">{tierBadge(opt.qualityTier)}</td>
                        <td className="tabular-nums px-3 py-2 text-right font-mono font-medium text-slate-900">
                          {formatUsd(opt.monthlyCost, 2)}
                        </td>
                        <td
                          className={`tabular-nums px-3 py-2 text-right font-mono font-semibold ${
                            opt.deltaFromCurrent > 0 ? "text-emerald-700" : "text-slate-600"
                          }`}
                        >
                          {opt.deltaFromCurrent > 0
                            ? `-${formatUsd(opt.deltaFromCurrent, 2)}`
                            : "$0.00"}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{opt.tradeOff}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {line.assumptions.length > 0 ? (
              <details className="mt-3 text-xs text-slate-600">
                <summary className="cursor-pointer font-medium text-slate-700 hover:text-teal-800">
                  View applied lever math &amp; assumptions ({line.assumptions.length})
                </summary>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {line.assumptions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </article>
        ))}
      </section>

      {/* Lever Order Transparency + Save Report Anchor */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">
          Calculation Order (Why Zero Double-Counting Is Guaranteed)
        </h3>
        <ol className="mt-2 space-y-1 text-xs text-slate-600">
          {report.leverOrder.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-slate-500">
          Always evaluate 50 representative production prompts before migrating a live workload.
        </p>
      </section>

      {showSaveForm && workloads.length > 0 ? (
        <SaveReportForm
          workloads={workloads}
          highSavings={flags.highSavings}
          alreadyEfficient={flags.alreadyEfficient}
        />
      ) : null}
    </div>
  );
}
