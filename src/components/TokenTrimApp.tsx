"use client";

import { useEffect, useMemo, useState } from "react";
import { calculateCostReport } from "@/lib/cost-engine";
import { LEAN_EXAMPLE_LINES, SAMPLE_WORKLOAD_LINES } from "@/lib/defaults";
import type { WorkloadLine } from "@/lib/types";
import { WorkloadForm } from "./WorkloadForm";
import { ResultsView } from "./ResultsView";

const STORAGE_KEY = "tokentrim_workloads_v1";

export function TokenTrimApp() {
  const [lines, setLines] = useState<WorkloadLine[]>(SAMPLE_WORKLOAD_LINES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed as WorkloadLine[]);
        }
      }
    } catch {
      // Ignore corrupt localStorage entries and fall back to sample data
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore quota / privacy-mode storage errors
    }
  }, [lines, hydrated]);

  const report = useMemo(() => calculateCostReport(lines), [lines]);

  return (
    <div className="space-y-8">
      <WorkloadForm
        lines={lines}
        onChange={setLines}
        onLoadSample={() => setLines(SAMPLE_WORKLOAD_LINES)}
        onLoadLean={() => setLines(LEAN_EXAMPLE_LINES)}
      />
      <ResultsView report={report} workloads={lines} showSaveForm={true} />
    </div>
  );
}
