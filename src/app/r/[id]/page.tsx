import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Terminal } from "lucide-react";
import { ResultsView } from "@/components/ResultsView";
import { formatUsd } from "@/lib/defaults";
import { getPublicReportById } from "@/lib/report-store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const publicReport = await getPublicReportById(id);

  if (!publicReport) {
    return { title: "Report not found — TokenTrim" };
  }

  const saving = formatUsd(publicReport.report.totals.totalAnnualListSaving, 0);
  const current = formatUsd(publicReport.report.totals.currentMonthlyCost, 0);
  const title = `TokenTrim Audit: ${saving}/yr in LLM savings`;
  const description = `Audited ${publicReport.workloads.length} workload(s) spending ${current}/mo. Private email and company name are stripped from this public link.`;
  const ogImage = `/api/og?id=${encodeURIComponent(id)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage]
    }
  };
}

export default async function PublicReportPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const publicReport = await getPublicReportById(id);

  if (!publicReport) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
              <Terminal className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                TokenTrim
              </span>
              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600">
                by Meterline
              </span>
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Run your own audit
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-teal-700">
              Public Shareable Audit · ID {publicReport.id}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              LLM Cost Optimization Breakdown
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              Email address and company name are automatically stripped from shared links.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            Audit your own stack →
          </Link>
        </div>

        <ResultsView report={publicReport.report} showSaveForm={false} />
      </main>
    </div>
  );
}
