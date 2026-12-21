# TokenTrim

> *Cut your LLM bill before your next invoice hits.*

**TokenTrim** is a free, zero-login LLM cost optimizer built for **Meterline** (Credex Web Development Intern Round 1 assignment). It helps engineers and founders audit multi-line LLM workloads, discover safe model downgrades, prompt caching, batch pricing, and hybrid routing savings without double-counting, and share sanitized public reports.

## Current Status (Day 1 of 6 — `2026-12-21`)
- [x] Day 1: Verified 6-provider pricing catalog (`19` models), Zod intake schema, deterministic cost engine, `12` Vitest tests, GitHub Actions CI, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `TESTS.md`, `BUILD_LOG.md`
- [ ] Day 2: Next.js + Tailwind UI, multi-line workload form (`localStorage`), results view, lever chart
- [ ] Day 3: Gemini plain-English `/api/intake` route + Zod review UI + rate limits + `$5/day` cap + `PROMPTS.md`
- [ ] Day 4: Supabase storage + Resend email + shareable `/r/[id]` URL + dynamic `/api/og` image + live Vercel deploy
- [ ] Day 5: Lighthouse mobile polish + `ARCHITECTURE.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`
- [ ] Day 6: 3 real customer interviews (`CUSTOMER_CONVERSATIONS.md`), `RETRO.md`, screenshots, demo video

## Quick Start
```bash
npm install
npm run lint
npm run typecheck
npm test
```

See `.env.example` for server-side environment variables required once the Next.js API routes ship (Days 3–4).
