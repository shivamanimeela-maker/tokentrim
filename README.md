# TokenTrim

> *Cut your LLM bill before your next invoice hits.*

**TokenTrim** is a free, zero-login LLM cost optimizer built for **Meterline** (Credex Web Development Intern Round 1 assignment). It helps technical founders and engineering leads audit multi-line LLM workloads across 6 providers, discover safe model downgrades, prompt caching, batch pricing, and hybrid routing savings with **zero double-counting**, and share PII-stripped public reports.

- **Deployed URL:** https://tokentrim-tawny.vercel.app *(live on Vercel production, public access verified)*
- **Demo Video:** https://www.loom.com/share/408f7ae01fc74dcd9396dbbfe300979a *(2:42 public walkthrough — no login required)*
- **CI Status:** GitHub Actions (`lint` · `typecheck` · `test` · `build`) on every push to `main`.

## Screenshots
| Desktop (High-Savings State) | Already-Lean Honest State | Mobile (`375 px`, Zero Overflow) |
| --- | --- | --- |
| ![TokenTrim Desktop](docs/screenshots/desktop-home.png) | ![TokenTrim Lean](docs/screenshots/desktop-lean.png) | ![TokenTrim Mobile](docs/screenshots/mobile-home.png) |

## Quick Start (Local)
```bash
git clone https://github.com/shivamanimeela-maker/tokentrim.git
cd tokentrim
npm install --legacy-peer-deps
cp .env.example .env.local   # fill optional keys; tool works even with AI off
npm run dev
```

Verify locally:
```bash
npm run lint
npm run typecheck
npm test        # 22 Vitest tests
npm run build
```

### Environment Variables (`.env.example`)
| Variable | Required? | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional (AI intake) | Google AI Studio key for `POST /api/intake`. When omitted, falls back cleanly to manual form. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-4-hydrogen` (override to any Gemini `generateContent` model ID). |
| `LLM_DAILY_SPEND_CAP_USD` | Optional | Hard UTC daily spend cap (default `5` USD/day). |
| `NEXT_PUBLIC_SUPABASE_URL` | Prod persistence | Supabase project URL (`supabase/schema.sql`). Dev falls back to in-memory store. |
| `SUPABASE_SERVICE_ROLE_KEY` | Prod persistence | Server-only key for `reports` inserts/reads (RLS blocks public anon reads). |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Prod email | Sends transactional report links via Resend *(free `onboarding@resend.dev` sandbox delivers only to the verified Resend signup email until a custom domain is added)*. |
| `NEXT_PUBLIC_APP_URL` | Optional | Base URL for shareable `/r/[id]` links & Open Graph images. |

### Deploy (Vercel Free Tier)
1. Import `shivamanimeela-maker/tokentrim` on [vercel.com/new](https://vercel.com/new).
2. Set install command to `npm install --legacy-peer-deps`.
3. Run `supabase/schema.sql` in Supabase SQL Editor and add env vars above in Vercel Project Settings.
4. Click **Deploy**.

## Decisions (5 Trade-offs & Why)
1. **Deterministic math, LLM only for intake:** Using Gemini solely in `/api/intake` prevents hallucinated token prices and double-counting, keeps latency <1 ms during slider edits, and allows the calculator to work offline or when AI is disabled.
2. **Sequential non-double-counting waterfall:** Caching is computed on the *recommended* model (never the replaced flagship), batching applies only to remaining spend, and hybrid routing prices the tier-1 split independently. Less flashy headline numbers—far higher engineer trust.
3. **Together AI instead of Groq for open-weight Llama:** Groq moved direct self-serve Llama 8B/70B models to Enterprise/Contact Sales pricing (Dec 2026); Together AI publishes transparent per-token reference rates.
4. **Honest DeepSeek modeling (Peak vs. Off-Peak):** DeepSeek publishes 2 V4 models (`v4-pro`, `flash`) with 50% off-peak pricing and no separate 24h Batch API. Modeled as a scheduling billing tier with `batchDiscount: 0` instead of inventing a fictional 3rd model.
5. **Server-side recompute + PII-stripped `/r/[id]`:** `/api/reports` ignores client-calculated totals and recomputes savings server-side; `toPublicReport()` strips `email`, `companyName`, `role`, and `spendBand` before rendering public pages or `next/og` images.

## Required Assignment Docs
- [ARCHITECTURE.md](ARCHITECTURE.md) · [BUILD_LOG.md](BUILD_LOG.md) · [RETRO.md](RETRO.md) · [TESTS.md](TESTS.md)
- [PRICING_SOURCES.md](PRICING_SOURCES.md) · [MODEL_TIERS.md](MODEL_TIERS.md) · [PROMPTS.md](PROMPTS.md)
- [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [LANDING_COPY.md](LANDING_COPY.md) · [METRICS.md](METRICS.md)
- [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) *(3 developer conversations logged — P., R., H.)*
