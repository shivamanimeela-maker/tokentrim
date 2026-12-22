"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Loader2, Mail, ShieldCheck } from "lucide-react";
import type { WorkloadLine } from "@/lib/types";

interface SaveReportFormProps {
  workloads: WorkloadLine[];
  highSavings: boolean;
  alreadyEfficient: boolean;
}

const SPEND_BANDS = ["<$500", "$500–$2k", "$2k–$10k", "$10k–$50k", "$50k+"] as const;

export function SaveReportForm({
  workloads,
  highSavings,
  alreadyEfficient
}: SaveReportFormProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [metaNote, setMetaNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName: companyName.trim() || undefined,
          role: role.trim() || undefined,
          spendBand: spendBand || undefined,
          website,
          workloads
        })
      });
      const data = (await res.json()) as {
        error?: string;
        publicUrl?: string;
        emailSent?: boolean;
        storage?: string;
      };
      if (!res.ok || !data.publicUrl) {
        setError(data.error ?? "Could not save your report. Please try again.");
        return;
      }
      setSavedUrl(data.publicUrl);
      const notes: string[] = [];
      if (data.emailSent) notes.push("Report link emailed to your inbox.");
      else notes.push("Share link created (transactional email key not configured on this instance).");
      if (data.storage === "memory_dev_fallback") {
        notes.push("Stored in ephemeral dev memory (add Supabase env vars for persistence).");
      }
      setMetaNote(notes.join(" "));
    } catch {
      setError("Network error while saving report.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!savedUrl) return;
    try {
      await navigator.clipboard.writeText(savedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard refusal
    }
  }

  return (
    <section
      id="save-report"
      aria-labelledby="save-report-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal-800">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          {alreadyEfficient
            ? "Price-drop alert signup"
            : highSavings
              ? "Save report & request Meterline call"
              : "Save & share this report"}
        </div>
        <h3 id="save-report-heading" className="mt-1 text-base font-bold text-slate-900">
          {alreadyEfficient
            ? "Get notified when provider prices drop for your stack"
            : "Email yourself a permanent, shareable link"}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          Your email and company name stay private and are automatically stripped from the public URL and Open Graph card.
        </p>
      </div>

      {savedUrl ? (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-900">Shareable report ready!</p>
          {metaNote ? <p className="mt-1 text-xs text-emerald-800">{metaNote}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-xs text-slate-900">
              {savedUrl}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <a
              href={savedUrl}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-700 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Open
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-email" className="mb-1 block text-xs font-medium text-slate-700">
              Work email <span className="text-rose-600">*</span>
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
          <div>
            <label htmlFor="lead-company" className="mb-1 block text-xs font-medium text-slate-700">
              Company name (optional, kept private)
            </label>
            <input
              id="lead-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Labs"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
          <div>
            <label htmlFor="lead-role" className="mb-1 block text-xs font-medium text-slate-700">
              Role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO, Staff Engineer, Founder..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
          <div>
            <label htmlFor="lead-spend" className="mb-1 block text-xs font-medium text-slate-700">
              Monthly LLM spend band (optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="">Select spend band</option>
              {SPEND_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>

          {/* Honeypot anti-bot field hidden from humans and screen readers */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="lead-website">Website</label>
            <input
              id="lead-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {error ? (
            <p role="alert" className="sm:col-span-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500">
              Rate-limited to 5 saves / 15 min per IP. No spam.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving…
                </>
              ) : alreadyEfficient ? (
                "Subscribe to price alerts"
              ) : (
                "Save & get shareable link"
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
