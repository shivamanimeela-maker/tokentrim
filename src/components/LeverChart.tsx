"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { CostReport } from "@/lib/types";
import { formatUsd } from "@/lib/defaults";

interface LeverChartProps {
  totals: CostReport["totals"];
}

export function LeverChart({ totals }: LeverChartProps) {
  const data = [
    { name: "Downgrade", amount: totals.downgradeSaving, fill: "#0f766e" },
    { name: "Caching", amount: totals.cachingSaving, fill: "#0284c7" },
    { name: "Batch", amount: totals.batchSaving, fill: "#4f46e5" },
    { name: "Routing", amount: totals.routingSaving, fill: "#059669" },
    { name: "Meterline 20%", amount: totals.meterlineDiscountSaving, fill: "#0f172a" }
  ];

  const hasSavings = data.some((d) => d.amount > 0);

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
        <div className="h-64 w-full min-w-0" role="img" aria-label="Bar chart showing monthly dollar savings from model downgrade, prompt caching, batch pricing, hybrid routing, and Meterline committed capacity discount.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#334155", fontSize: 12 }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                tick={{ fill: "#475569", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                formatter={(value) => [formatUsd(Number(value), 2), "Monthly saving"]}
                contentStyle={{
                  borderRadius: "8px",
                  borderColor: "#cbd5e1",
                  fontSize: "12px"
                }}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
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
