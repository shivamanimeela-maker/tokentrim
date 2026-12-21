# Build Log — TokenTrim

## Day 1 — 2026-12-21
**Hours worked:** 1.5
**Shipped today:** Chose product name **TokenTrim** and Gemini for plain-English intake; verified Dec 2026 official API pricing across 6 providers (19 model entries); built TypeScript model catalog (`src/lib/models.ts`), Zod intake schema (`src/lib/schema.ts`), deterministic non-double-counting cost engine (`src/lib/cost-engine.ts`), 12 Vitest unit tests (`tests/cost-engine.test.ts`), GitHub Actions CI (`.github/workflows/ci.yml`), `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `TESTS.md`.
**Learned:** Groq transitioned direct self-serve Meta Llama models to Enterprise pricing, so Together AI was chosen as the hosted open-weight provider with published rates. DeepSeek V4 uses dynamic Peak/Off-Peak pricing without a separate 24h Batch API, which required explicit non-stacking flags in `ModelDef`.
**Stuck on:** DeepSeek only publishes 2 distinct V4 models (`v4-pro`, `flash`) instead of 3; documented Off-Peak Flash honestly as a scheduling billing tier rather than inventing a 3rd model.
**Tomorrow:** Scaffold Next.js App Router + Tailwind UI, build multi-line workload input with `localStorage` persistence, results dashboard, top-3 model comparison table, Recharts lever chart, and start reaching out to 3 real LLM API users for `CUSTOMER_CONVERSATIONS.md`.
