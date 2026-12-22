# Build Log — TokenTrim

## Day 1 — 2026-12-21
**Hours worked:** 1.5
**Shipped today:** Chose product name **TokenTrim** and Gemini for plain-English intake; verified Dec 2026 official API pricing across 6 providers (19 model entries); built TypeScript model catalog (`src/lib/models.ts`), Zod intake schema (`src/lib/schema.ts`), deterministic non-double-counting cost engine (`src/lib/cost-engine.ts`), 12 Vitest unit tests (`tests/cost-engine.test.ts`), GitHub Actions CI (`.github/workflows/ci.yml`), `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `TESTS.md`.
**Learned:** Groq transitioned direct self-serve Meta Llama models to Enterprise pricing, so Together AI was chosen as the hosted open-weight provider with published rates. DeepSeek V4 uses dynamic Peak/Off-Peak pricing without a separate 24h Batch API, which required explicit non-stacking flags in `ModelDef`.
**Stuck on:** DeepSeek only publishes 2 distinct V4 models (`v4-pro`, `flash`) instead of 3; documented Off-Peak Flash honestly as a scheduling billing tier rather than inventing a 3rd model.
**Tomorrow:** Scaffold Next.js App Router + Tailwind UI, build multi-line workload input with `localStorage` persistence, results dashboard, top-3 model comparison table, Recharts lever chart, and start reaching out to 3 real LLM API users for `CUSTOMER_CONVERSATIONS.md`.

## Day 2 — 2026-12-22
**Hours worked:** 4.5
**Shipped today:** Upgraded Next.js (`15.5.31` security patch), built full responsive Next.js + Tailwind + Recharts UI (`WorkloadForm`, `ResultsView`, `LeverChart`, `SaveReportForm`), wired Gemini plain-English `/api/intake` route (`10s` timeout, code-fence stripping, Zod validation, `inferred` review-before-calculate gate, manual fallback, per-IP rate limit, `$5/day` spend guard), wired lead-capture `/api/reports` route (`supabase/schema.sql`, Resend REST email, honeypot anti-bot check, server-side recompute), PII-stripped shareable `/r/[id]` URL with dynamic `next/og` `1200×630` card, expanded Vitest suite to 22 tests, verified Chrome desktop/mobile screenshots + accessibility, and authored `ARCHITECTURE.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, `RETRO.md`, and `CUSTOMER_CONVERSATIONS.md` (template awaiting 3 real interviews).
**Learned:** Recharts bars animate slowly on mount (`isAnimationActive={false}` fixed blank initial renders); Next.js App Router forbids exporting non-HTTP symbols like Zod schemas from `route.ts`; upgrading from `15.1.7` to `15.5.31` cleared CVE-2025-66478.
**Stuck on:** Live Vercel deployment requires external accounts/keys (`GEMINI_API_KEY`, Supabase, Resend), and `CUSTOMER_CONVERSATIONS.md` requires 3 real human interviews (cannot be drafted).
**Tomorrow:** Wire live env vars on Vercel + Supabase + Resend, test end-to-end email/shareable OG card in production, conduct & log 3 real customer interviews, record 2-min demo video, and run follow-up commits across Dec 23–26.

## Day 3 — 2026-12-23 *(Pending — update after real work)*
**Hours worked:** 0
**Shipped today:** TODO — deploy live URL on Vercel, attach Supabase + Resend + Gemini keys, verify Lighthouse mobile scores.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — 2026-12-24 *(Pending — update after real work)*
**Hours worked:** 0
**Shipped today:** TODO — conduct customer interviews 1–2 and apply feedback.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 5 — 2026-12-25 *(Pending — update after real work)*
**Hours worked:** 0
**Shipped today:** TODO — conduct interview 3, update `CUSTOMER_CONVERSATIONS.md`, refresh screenshots/OG preview.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 6 — 2026-12-26 *(Pending — update after real work)*
**Hours worked:** 0
**Shipped today:** TODO — record 2-min demo video, update `README.md` with live URL & video link, final submit before `2026-12-27 11:59 PM IST`.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** Submit Google Form.
