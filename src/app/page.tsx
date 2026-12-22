import { Terminal } from "lucide-react";
import { TokenTrimApp } from "@/components/TokenTrimApp";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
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
          </div>
          <nav aria-label="Primary" className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <a
              href="https://github.com/shivamanimeela-maker/tokentrim/blob/main/PRICING_SOURCES.md"
              target="_blank"
              rel="noreferrer"
              className="hover:text-teal-700"
            >
              Pricing Sources
            </a>
            <a
              href="https://github.com/shivamanimeela-maker/tokentrim/blob/main/MODEL_TIERS.md"
              target="_blank"
              rel="noreferrer"
              className="hover:text-teal-700"
            >
              Model Tiers
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Cut your LLM bill before your next invoice hits.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Compare 6 providers, prompt caching, batch pricing, and hybrid routing across your real workloads. Free, deterministic, and zero login required.
          </p>
        </section>

        <TokenTrimApp />
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong>TokenTrim</strong> — built for Meterline (fictional company, Credex Round 1 assignment). Official token pricing checked 2026-12-21.
          </p>
          <p>No login required · Zero tracking pixels</p>
        </div>
      </footer>
    </div>
  );
}
