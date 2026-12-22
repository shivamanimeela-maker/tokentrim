# Landing Copy — TokenTrim

## Hero Headline (9 words — ≤ 10 words)
Cut your LLM bill before your next invoice hits.

## Subheadline (21 words — ≤ 25 words)
Compare 6 providers, prompt caching, batch pricing, and hybrid routing across your real workloads. Free, deterministic, and zero login required.

## Primary CTA Copy
- **Hero / Calculator primary action:** `Calculate my LLM savings` *(instant, no login)*
- **High-savings banner (`>$1,000/mo`):** `Book Meterline review →`
- **Already-lean banner (`<$50/mo`):** `Subscribe to price alerts`
- **Public report growth loop (`/r/[id]`):** `Audit your own stack →`

## Social Proof Block (`[MOCKED]` — labeled explicitly per brief)
> **[MOCKED PLACEHOLDER — Replace with real quotes after launch]**
>
> *"TokenTrim showed us our nightly ticket tagger didn't need a frontier model—batching + swapping saved us $1,900/mo in 10 minutes."*
> — **[MOCKED]** R. K., Head of Engineering, Series A SaaS
>
> *"First cost calculator that actually refused to double-count prompt caching on a model it told us to replace."*
> — **[MOCKED]** A. M., Technical Co-founder, Seed AI Startup

## FAQ (5 Questions)

### 1. Is my data stored?
No login is required and manual workload inputs stay in your browser's `localStorage` until you choose **Save & get shareable link**. If you save a report, your email and company name are stored privately in Postgres (RLS enabled) and **stripped automatically** from public `/r/[id]` URLs and Open Graph preview cards.

### 2. How accurate is this?
Every token rate comes from official provider pricing pages (logged in `PRICING_SOURCES.md` with check dates). The math is 100% deterministic TypeScript—no LLM guesses dollars. Still, actual bills vary with cold-cache write ratios, context length tiers, and regional surcharges, so treat savings as directional estimates and test 50 real prompts before switching models.

### 3. Why do you ask for my workload description in plain English instead of letting AI calculate the bill?
Counting tokens by hand is tedious, so Gemini handles *only* turning rough English into editable draft fields (marked `inferred`). Deterministic code runs all pricing math so results stay reproducible and never double-count levers.

### 4. What if my setup is already cheap or optimized?
We tell you honestly. If projected list savings fall below `$50/mo`, TokenTrim hides the sales pitch and offers price-drop alerts for your stack instead.

### 5. What is Meterline's 20% discount?
Meterline (fictional company created for this assignment) models a committed-use capacity gateway offering a flat 20% off post-optimization list rates. It is shown *separately* from list-price engineering savings so you can see exactly what comes from your own changes versus committed pricing.
