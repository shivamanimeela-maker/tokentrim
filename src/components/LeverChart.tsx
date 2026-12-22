"use client";

import type { CostReport } from "@/lib/types";
import { formatUsd } from "@/lib/defaults";

interface LeverChartProps {
  totals: CostReport["totals"];
}

function niceCeiling(maxVal: number): number {
  if (maxVal <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const frac = maxVal / exp;
  const niceFrac = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
  return niceFrac * exp;
}

function formatAxisTick(value: number): string {
  if (value === 0) return "$0";
  if (value >= 1000) return `$${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  if (value < 1) return `$${value.toFixed(2)}`;
  return `$${Math.round(value)}`;
}

export function LeverChart({ totals }: LeverChartProps) {
  const data = [
    { name: "Downgrade", amount: totals.downgradeSaving, fill: "#0f766e" },
    { name: "Caching", amount: totals.cachingSaving, fill: "#0284c7" },
    { name: "Batch", amount: totals.batchSaving, fill: "#4f46e5" },
    { name: "Routing", amount: totals.routingSaving, fill: "#059669" },
    { name: "Meterline 20%", amount: totals.meterlineDiscountSaving, fill: "#0f172a" }
  ];

  const maxAmount = Math.max(...data.map((d) => d.amount), 0);
  const hasSavings = maxAmount > 0;
  const ceiling = niceCeiling(maxAmount);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => ceiling * ratio);

  return (
    <section
      aria-labelledby="lever-chart-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 id="lever-chart-heading" className="text-base font-semibold text-slate-900">
            Monthly Savings by Optimization Lever
          </h3>
          <p className="text-xs text-slate-600">
            Sequential waterfall — zero double-counting. Meterline 20% applies on top of optimized list price.
          </p>
        </div>
      </div>

      {hasSavings ? (
        <div
          className="relative h-64 w-full min-w-0 pt-3 pb-7"
          role="img"
          aria-label={`Bar chart of monthly savings: ${data.map((d) => `${d.name} ${formatUsd(d.amount, 2)}`).join(", ")}.`}
        >
          {/* Horizontal gridlines + Y-axis labels */}
          <div className="relative flex h-full w-full">
            <div className="flex w-14 shrink-0 flex-col justify-between pr-2 text-right text-[11px] font-medium text-slate-500 tabular-nums">
              {ticks.map((t, i) => (
                <span key={i} className="-translate-y-1/2 leading-none">
                  {formatAxisTick(t)}
                </span>
              ))}
            </div>
            <div className="relative flex-1 min-w-0">
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                {ticks.map((_, i) => (
                  <div
                    key={i}
                    className={
                      i === ticks.length - 1
                        ? "w-full border-t border-slate-300"
                        : "w-full border-t border-dashed border-slate-200"
                    }
                  />
                ))}
              </div>
              <div className="relative z-10 flex h-full items-end justify-around gap-2 px-1 sm:gap-4 sm:px-3">
                {data.map((entry) => {
                  const pct = ceiling > 0 ? (entry.amount / ceiling) * 100 : 0;
                  const visualPct = entry.amount > 0 ? Math.max(pct, 1.5) : 0;
                  return (
                    <div
                      key={entry.name}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end min-w-0"
                      title={`${entry.name}: ${formatUsd(entry.amount, 2)}/mo`}
                    >
                      <div
                        className="w-full max-w-[76px] rounded-t-md transition-opacity group-hover:opacity-85"
                        style={{
                          height: `${visualPct}%`,
                          backgroundColor: entry.fill
                        }}
                      />
                      <span className="absolute -bottom-6 w-full truncate text-center text-[11px] font-medium text-slate-700">
                        {entry.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
          No additional savings detected for this workload configuration.
        </div>
      )}

      {/* Screen-reader & quick-scan tabular summary */}
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-5">
        {data.map((item) => (
          <div key={item.name} className="min-w-0 rounded-md bg-slate-50 px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.fill }}
                aria-hidden="true"
              />
              <span className="truncate">{item.name}</span>
            </div>
            <div className="tabular-nums mt-0.5 text-sm font-semibold text-slate-900">
              {formatUsd(item.amount, 2)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
