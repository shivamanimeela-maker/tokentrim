# Architecture — TokenTrim

## System Diagram

```mermaid
flowchart LR
  User["Visitor (Browser / Mobile)"] --> Page["Next.js App Router (/)"]
  Page --> LS["localStorage Persistence"]
  Page --> Engine["Deterministic Cost Engine (TS)"]
  Page -- "Plain-English text (<=2,000 chars)" --> IntakeAPI["POST /api/intake"]
  IntakeAPI --> Guard["IP Rate Limit (10/15m) + $5/day Spend Guard"]
  Guard --> Gemini["Google Gemini REST API (gemini-4-hydrogen)"]
  Gemini --> Zod["stripCodeFences + Zod IntakeResponseSchema"]
  Zod -- "Valid draft + inferredFields" --> Review["User Review & Edit Gate"]
  Zod -- "Fail / Timeout / Disabled" --> Fallback["Graceful Manual Form Fallback"]
  Review --> Engine

  Engine --> SaveForm["SaveReportForm (shown ONLY after results)"]
  SaveForm -- "POST /api/reports + honeypot" --> ReportsAPI["POST /api/reports (5/15m per IP)"]
  ReportsAPI --> Recompute["Server Recompute via Cost Engine"]
  Recompute --> DB["Supabase Postgres (reports, RLS enabled)"]
  ReportsAPI --> Resend["Resend Transactional Email"]
  ReportsAPI --> Share["GET /r/[id] (PII stripped)"]
  Share --> OG["GET /api/og?id=[id] (1200x630 PNG)"]
```

## Data Flow: Plain-English Input to Final Report
1. **Cold arrival:** Visitor lands on `/` with zero login; realistic sample workloads render immediately from `src/lib/defaults.ts`.
2. **Optional AI intake:** User enters a description (`10–2,000` chars) and clicks **Extract workload lines**.
3. **Abuse & cost checks:** `/api/intake` validates length, checks `GEMINI_API_KEY`, enforces `10 req / 15 min` per IP, and reserves conservative worst-case USD cost against the `$5/day` UTC spend guard.
4. **LLM extraction (the *only* AI call):** Calls Gemini REST (`temperature: 0.1`, `maxOutputTokens: 1200`, `10s` `AbortController` timeout, `responseMimeType: "application/json"`). Actual `usageMetadata` settles the spend guard; errors release the reservation.
5. **Strict validation + human review:** `parseAndValidateIntake()` strips accidental code fences, runs `IntakeResponseSchema` (Zod + catalog `superRefine`), deduplicates IDs, and returns draft lines with `inferredFields`. **No cost math runs until the user edits/confirms "Apply & calculate".** On any failure, timeout, or missing key, the UI falls back smoothly to the manual form.
6. **Deterministic cost engine:** `calculateCostReport()` applies levers strictly in order (downgrade → caching on *recommended* model → batch → routing → flat 20% Meterline committed discount), preventing double-counting.
7. **Lead capture & sharing:** After viewing results, the user may submit email (+ optional company/role/spend band). `/api/reports` checks a hidden honeypot + `5 req / 15 min` per-IP limit, **recomputes the report server-side** (never trusting client totals), persists to Supabase (`reports` with RLS), sends a Resend email link, and returns `/r/[id]`.
8. **Privacy-safe public URL & OG card:** `/r/[id]` and `/api/og` call `getPublicReportById()`, selecting only non-PII columns (`workloads_json`, `report_json`). Email, company name, role, and spend band are never exposed.

## Why This Stack
- **Next.js 15 App Router + TypeScript:** Co-locates interactive client calculator, server API routes (keeping all API keys off the client bundle), SSR metadata for `/r/[id]`, and `next/og` image generation in one deployable Vercel unit.
- **Zod:** Single source of truth validating both Gemini's JSON output and `/api/reports` payloads.
- **Tailwind CSS + Lucide + Zero-Dep Bar Chart:** Fast custom UI without heavy prebuilt dashboard templates or chart-library runtime overhead; replaced Recharts 2.x after mobile Lighthouse measured `83` Performance (`680 ms` TBT) with a crisp accessible CSS/HTML bar chart and tabular summary grid.
- **Supabase Postgres (REST) + Resend (REST):** Zero heavy SDK bloat, generous free tiers, real relational persistence, and clean server-side RLS.

## Keeping LLM Cost & Latency Bounded
- **Strict input/output caps:** `MAX_INTAKE_CHARS = 2000`, `MAX_INTAKE_OUTPUT_TOKENS = 1200`.
- **Per-IP rate limiting:** `10` AI calls / `15 min` and `5` report saves / `15 min`.
- **Hard `$5/day` spend cap:** Pre-call worst-case reservation + post-call actual token settlement + UTC midnight rollover. *(Defense in depth: also configure a hard budget alert/cap in Google AI Studio / GCP Billing.)*
- **10-second timeout:** `AbortController` prevents hung serverless invocations and triggers manual fallback immediately.
- **Zero LLM math:** Cost calculation runs client-side and server-side in <1 ms via pure TypeScript.

## Scaling to 10,000 Reports / Day
1. **Shared distributed limiter & spend cap:** Replace in-memory `Map` guards with **Upstash Redis** (atomic sliding-window + `INCRBYFLOAT` daily spend key) so limits hold across all serverless instances and regions.
2. **Database pooling & read caching:** Put Supabase behind PgBouncer / connection pooling, cache immutable `/r/[id]` pages & `/api/og` PNGs at Vercel Edge (`Cache-Control: public, max-age=86400, s-maxage=604800, immutable`).
3. **Async email queue:** Offload Resend sends to a queue (Inngest / SQS / QStash) with retries so `/api/reports` responds in <150 ms.
4. **Pricing catalog versioning:** Store versioned `pricing_snapshots` in Postgres so historical `/r/[id]` links remain reproducible while enabling automated price-change email alerts.
5. **Observability & alerts:** Structured logs + Sentry + Slack webhook whenever Gemini fallback rate exceeds 5% or daily spend hits 80%.
