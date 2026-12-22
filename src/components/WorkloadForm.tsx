"use client";

import { useState } from "react";
import { AlertCircle, Check, Copy, Loader2, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { MODEL_CATALOG, PROVIDER_LABELS, TASK_LABELS } from "@/lib/models";
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from "@/lib/types";
import { createBlankLine } from "@/lib/defaults";
import { MAX_INTAKE_CHARS } from "@/lib/intake-prompt";

interface WorkloadFormProps {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onLoadSample: () => void;
  onLoadLean: () => void;
}

interface IntakeApiResponse {
  fallback: boolean;
  reason?: string;
  message?: string;
  lines?: WorkloadLine[];
  assumptionsNote?: string | null;
  modelUsed?: string;
}

const QUALITY_OPTIONS: { value: QualityRequirement; label: string; hint: string }[] = [
  { value: "must_stay_frontier", label: "Must stay frontier", hint: "Tier 3 only" },
  { value: "good_enough", label: "Good enough is fine", hint: "Tier 2+" },
  { value: "cheapest_that_works", label: "Cheapest that works", hint: "Tier 1+" }
];

const PROVIDERS = Object.keys(PROVIDER_LABELS) as ProviderId[];
const TASKS = Object.keys(TASK_LABELS) as TaskType[];

function InferredTag({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
      inferred
    </span>
  );
}

export function WorkloadForm({
  lines,
  onChange,
  onLoadSample,
  onLoadLean
}: WorkloadFormProps) {
  const [intakeText, setIntakeText] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [pendingDraft, setPendingDraft] = useState<{
    lines: WorkloadLine[];
    note: string | null;
    modelUsed: string;
  } | null>(null);

  async function handleExtract() {
    const trimmed = intakeText.trim();
    if (trimmed.length < 10) {
      setIntakeError("Describe your workload in at least 10 characters, or edit the manual form below.");
      return;
    }
    setIntakeLoading(true);
    setIntakeError(null);
    setPendingDraft(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed })
      });
      const data = (await res.json()) as IntakeApiResponse;

      if (!res.ok || data.fallback || !data.lines?.length) {
        setIntakeError(
          data.message ??
            "AI intake could not parse that description. Please adjust the manual workload lines below."
        );
        return;
      }

      // Pause for user review & editing BEFORE running cost calculations
      setPendingDraft({
        lines: data.lines,
        note: data.assumptionsNote ?? null,
        modelUsed: data.modelUsed ?? "gemini"
      });
    } catch {
      setIntakeError("Network error while calling AI intake. The manual form below works completely offline.");
    } finally {
      setIntakeLoading(false);
    }
  }

  function updateDraftLine(index: number, patch: Partial<WorkloadLine>) {
    if (!pendingDraft) return;
    setPendingDraft({
      ...pendingDraft,
      lines: pendingDraft.lines.map((l, i) => (i === index ? { ...l, ...patch } : l))
    });
  }

  function applyDraft() {
    if (!pendingDraft) return;
    onChange(pendingDraft.lines);
    setPendingDraft(null);
    setIntakeError(null);
  }

  function updateLine(index: number, patch: Partial<WorkloadLine>) {
    const next = lines.map((line, i) => {
      if (i !== index) return line;
      const cleared = line.inferredFields?.filter((f) => !(f in patch));
      return { ...line, ...patch, inferredFields: cleared };
    });
    onChange(next);
  }

  function handleProviderChange(index: number, provider: ProviderId) {
    const firstModel = MODEL_CATALOG.find((m) => m.provider === provider);
    if (!firstModel) return;
    updateLine(index, { provider, modelId: firstModel.id });
  }

  function addLine() {
    onChange([...lines, createBlankLine()]);
  }

  function duplicateLine(index: number) {
    const source = lines[index];
    if (!source) return;
    const copy: WorkloadLine = {
      ...source,
      id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      label: `${source.label} (copy)`
    };
    onChange([...lines.slice(0, index + 1), copy, ...lines.slice(index + 1)]);
  }

  function removeLine(index: number) {
    if (lines.length <= 1) return;
    onChange(lines.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-5">
      {/* Plain-English Gemini intake with review-before-calculate gate */}
      <section
        aria-labelledby="intake-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h2 id="intake-heading" className="text-sm font-semibold text-slate-900">
              Plain-English Workload Intake
            </h2>
            <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
              Gemini · review before calculating
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              Load sample (high savings)
            </button>
            <button
              type="button"
              onClick={onLoadLean}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              Load already-lean example
            </button>
          </div>
        </div>

        <label htmlFor="plain-english-intake" className="sr-only">
          Describe your LLM workload in plain English
        </label>
        <textarea
          id="plain-english-intake"
          rows={3}
          maxLength={MAX_INTAKE_CHARS}
          value={intakeText}
          onChange={(e) => setIntakeText(e.target.value)}
          aria-describedby="intake-note"
          placeholder='e.g. "We run a support bot on GPT-4-class models, about 40k chats a month with a long system prompt, and a nightly job on Claude Opus that tags 200k tickets."'
          className="mt-3 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p id="intake-note" className="text-xs text-slate-600">
            The LLM extracts draft fields only — all cost math runs deterministically in TypeScript.{" "}
            <span className="tabular-nums font-mono text-slate-500">
              {intakeText.length}/{MAX_INTAKE_CHARS}
            </span>
          </p>
          <button
            type="button"
            onClick={handleExtract}
            disabled={intakeLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1"
          >
            {intakeLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Extracting…
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Extract workload lines
              </>
            )}
          </button>
        </div>

        {/* Graceful fallback alert */}
        {intakeError ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>{intakeError}</p>
          </div>
        ) : null}

        {/* Review & Edit panel before applying to cost engine */}
        {pendingDraft ? (
          <div className="mt-4 rounded-lg border border-teal-300 bg-teal-50/60 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Review extracted workloads ({pendingDraft.lines.length}) before calculating
                </h3>
                <p className="mt-0.5 text-xs text-slate-700">
                  Extracted by <code className="font-mono">{pendingDraft.modelUsed}</code>. Amber{" "}
                  <span className="rounded bg-amber-100 px-1 py-0.5 text-[10px] font-medium text-amber-800">
                    inferred
                  </span>{" "}
                  badges mark estimated fields. Adjust anything before clicking Apply.
                </p>
                {pendingDraft.note ? (
                  <p className="mt-1 text-xs italic text-slate-600">{pendingDraft.note}</p>
                ) : null}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDraft(null)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Discard
                </button>
                <button
                  type="button"
                  onClick={applyDraft}
                  className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Apply &amp; calculate
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {pendingDraft.lines.map((dl, idx) => (
                <div
                  key={dl.id}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-teal-200 bg-white p-3 sm:grid-cols-4"
                >
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-medium text-slate-600">
                      Label
                      <InferredTag show={Boolean(dl.inferredFields?.includes("label"))} />
                    </label>
                    <input
                      type="text"
                      value={dl.label}
                      onChange={(e) => updateDraftLine(idx, { label: e.target.value })}
                      className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Requests / mo
                      <InferredTag show={Boolean(dl.inferredFields?.includes("requestsPerMonth"))} />
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={dl.requestsPerMonth}
                      onChange={(e) =>
                        updateDraftLine(idx, { requestsPerMonth: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Model
                      <InferredTag show={Boolean(dl.inferredFields?.includes("modelId"))} />
                    </label>
                    <select
                      value={dl.modelId}
                      onChange={(e) => {
                        const model = MODEL_CATALOG.find((m) => m.id === e.target.value);
                        if (model) updateDraftLine(idx, { provider: model.provider, modelId: model.id });
                      }}
                      className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {MODEL_CATALOG.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.providerLabel}: {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Avg input tok
                      <InferredTag show={Boolean(dl.inferredFields?.includes("avgInputTokens"))} />
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={dl.avgInputTokens}
                      onChange={(e) =>
                        updateDraftLine(idx, { avgInputTokens: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Avg output tok
                      <InferredTag show={Boolean(dl.inferredFields?.includes("avgOutputTokens"))} />
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={dl.avgOutputTokens}
                      onChange={(e) =>
                        updateDraftLine(idx, { avgOutputTokens: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Repeated prefix %
                      <InferredTag show={Boolean(dl.inferredFields?.includes("repeatedPrefixShare"))} />
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={Math.round(dl.repeatedPrefixShare * 100)}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          repeatedPrefixShare: Math.min(95, Math.max(0, Number(e.target.value) || 0)) / 100
                        })
                      }
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Batchable %
                      <InferredTag show={Boolean(dl.inferredFields?.includes("batchableShare"))} />
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={Math.round(dl.batchableShare * 100)}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          batchableShare: Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100
                        })
                      }
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Multi-line workload editor */}
      <section aria-labelledby="workload-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="workload-heading" className="text-base font-semibold text-slate-900">
              Your LLM Workloads ({lines.length})
            </h2>
            <p className="text-xs text-slate-600">
              Changes recalculate instantly. Zero login required.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add workload line
            </button>
          </div>
        </div>

        {lines.map((line, index) => {
          const providerModels = MODEL_CATALOG.filter((m) => m.provider === line.provider);
          const prefixId = `line-${line.id}`;
          return (
            <article
              key={line.id}
              className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${prefixId}-label`} className="sr-only">
                    Workload name for line {index + 1}
                  </label>
                  <input
                    id={`${prefixId}-label`}
                    type="text"
                    value={line.label}
                    onChange={(e) => updateLine(index, { label: e.target.value })}
                    className="w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-teal-600 focus:bg-white focus:outline-none"
                    placeholder="Workload label"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicateLine(index)}
                    aria-label={`Duplicate ${line.label}`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLine(index)}
                    disabled={lines.length <= 1}
                    aria-label={`Remove ${line.label}`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="min-w-0">
                  <label
                    htmlFor={`${prefixId}-provider`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Provider
                    <InferredTag show={Boolean(line.inferredFields?.includes("provider"))} />
                  </label>
                  <select
                    id={`${prefixId}-provider`}
                    value={line.provider}
                    onChange={(e) => handleProviderChange(index, e.target.value as ProviderId)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {PROVIDERS.map((pid) => (
                      <option key={pid} value={pid}>
                        {PROVIDER_LABELS[pid]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0 sm:col-span-1 lg:col-span-2">
                  <label
                    htmlFor={`${prefixId}-model`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Current Model
                    <InferredTag show={Boolean(line.inferredFields?.includes("modelId"))} />
                  </label>
                  <select
                    id={`${prefixId}-model`}
                    value={line.modelId}
                    onChange={(e) => updateLine(index, { modelId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (${m.inputPer1M.toFixed(2)} in / ${m.outputPer1M.toFixed(2)} out per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`${prefixId}-requests`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Requests / month
                    <InferredTag show={Boolean(line.inferredFields?.includes("requestsPerMonth"))} />
                  </label>
                  <input
                    id={`${prefixId}-requests`}
                    type="number"
                    min={0}
                    max={1_000_000_000}
                    step={1000}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(index, {
                        requestsPerMonth: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="tabular-nums w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`${prefixId}-input-tokens`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Avg input tokens / req
                    <InferredTag show={Boolean(line.inferredFields?.includes("avgInputTokens"))} />
                  </label>
                  <input
                    id={`${prefixId}-input-tokens`}
                    type="number"
                    min={1}
                    max={200_000}
                    step={100}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(index, {
                        avgInputTokens: Math.max(1, Number(e.target.value) || 1)
                      })
                    }
                    className="tabular-nums w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`${prefixId}-output-tokens`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Avg output tokens / req
                    <InferredTag show={Boolean(line.inferredFields?.includes("avgOutputTokens"))} />
                  </label>
                  <input
                    id={`${prefixId}-output-tokens`}
                    type="number"
                    min={1}
                    max={100_000}
                    step={50}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(index, {
                        avgOutputTokens: Math.max(1, Number(e.target.value) || 1)
                      })
                    }
                    className="tabular-nums w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`${prefixId}-task`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Task type
                    <InferredTag show={Boolean(line.inferredFields?.includes("taskType"))} />
                  </label>
                  <select
                    id={`${prefixId}-task`}
                    value={line.taskType}
                    onChange={(e) => updateLine(index, { taskType: e.target.value as TaskType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {TASKS.map((t) => (
                      <option key={t} value={t}>
                        {TASK_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0 sm:col-span-1 lg:col-span-2">
                  <label
                    htmlFor={`${prefixId}-quality`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Quality requirement
                    <InferredTag show={Boolean(line.inferredFields?.includes("qualityRequirement"))} />
                  </label>
                  <select
                    id={`${prefixId}-quality`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(index, {
                        qualityRequirement: e.target.value as QualityRequirement
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q.value} value={q.value}>
                        {q.label} ({q.hint})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sliders */}
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`${prefixId}-prefix`} className="font-medium text-slate-700">
                      Repeated input prefix (system prompt / context)
                      <InferredTag show={Boolean(line.inferredFields?.includes("repeatedPrefixShare"))} />
                    </label>
                    <span className="tabular-nums font-mono font-semibold text-teal-800">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${prefixId}-prefix`}
                    type="range"
                    min={0}
                    max={95}
                    step={5}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(index, { repeatedPrefixShare: Number(e.target.value) / 100 })
                    }
                    className="mt-1.5 w-full accent-teal-700"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`${prefixId}-batch`} className="font-medium text-slate-700">
                      Requests tolerant of up to 24h batch delay
                      <InferredTag show={Boolean(line.inferredFields?.includes("batchableShare"))} />
                    </label>
                    <span className="tabular-nums font-mono font-semibold text-indigo-800">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${prefixId}-batch`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(index, { batchableShare: Number(e.target.value) / 100 })
                    }
                    className="mt-1.5 w-full accent-indigo-700"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
