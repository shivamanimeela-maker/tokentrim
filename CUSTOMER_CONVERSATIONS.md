# Customer Conversations

> [!NOTE]
> **Progress: 3 of 3 completed (`2026-12-22`).** Initials are used per participant privacy preference. All product changes below are marked honestly as *planned / roadmap* until shipped and verified in `src/`.

---

## Conversation 1 — P. *(async chat, 2026-12-22)*
- **Role:** Developer / Builder (experimenting with AI-powered apps, chatbots, and automation tools)
- **Company stage:** Independent / student developer projects
- **Approximate monthly LLM spend:** ~$5–$15/mo on OpenAI API (`GPT-4o-mini`) + Google Gemini (`Gemini Flash`)
- **Direct quotes (verbatim from reply):**
  1. `"Around $5–$15/month, depending on usage. Mostly using the OpenAI API and Gemini."`
  2. `"I usually check token usage, reduce unnecessary context in prompts, switch to cheaper models, and add caching where possible."`
  3. `"One thing I'd like to see is a more accurate comparison of actual API usage costs, including input/output tokens and different pricing tiers. A simple recommendation explaining which model is best for a particular workload would also be helpful."`
- **Most surprising thing they said:** Even at $5–$15/month spend, developers already hit rate limits and actively think about caching and context trimming — yet still want a plain-English explanation of *which* model fits a given workload and a clearer visible split between input/output token rates and pricing tiers.
- **What it changed in TokenTrim:** Flagged two honest gaps to ship in the next UI iteration (not yet deployed): (1) expose a clearer input vs. output token cost breakdown and pricing-tier note directly inside the top-3 comparison table, and (2) add a concise 1-line "Why this model" recommendation summary per workload line. Also noted that `GPT-4o-mini` is a common legacy reference users expect to see alongside the newer catalog entries.

## Conversation 2 — R. *(async chat, 2026-12-22)*
- **Role:** Developer / Student builder (small AI chatbots and automation experiments)
- **Company stage:** Free-tier / early personal projects
- **Approximate monthly LLM spend:** ~$0–$5/mo on Google Gemini (`Gemini Flash`) + OpenAI API (`GPT-4o-mini`)
- **Direct quotes (verbatim from reply):**
  1. `"Around $0–$5/month. Mostly using free tiers and experimenting with Gemini and OpenAI APIs."`
  2. `"I usually switch to cheaper models, reduce prompt length, and check token usage."`
  3. `"I like the cost comparison feature. It would be even better if there were simple explanations for beginners showing which model is best for different tasks."`
- **Most surprising thing they said:** Even beginners on free tiers hit rate limits and actively look for guidance on *which model fits which task*, not just raw per-token dollar math.
- **What it changed in TokenTrim:** Flagged as a planned UI improvement (not yet deployed): add a short beginner-friendly task-to-model hint (e.g., 1-line note explaining why a tier-1/2 model fits chat vs. classification vs. code) alongside the top-3 comparison table.

## Conversation 3 — H. *(async chat, 2026-12-22)*
- **Role:** Developer (AI agents, backend automation workflows, and LLM-based applications)
- **Company stage:** Active indie / developer projects
- **Approximate monthly LLM spend:** ~$30–$50/mo on OpenAI GPT models + Anthropic (`Claude Sonnet`)
- **Direct quotes (verbatim from reply):**
  1. `"Around $30–$50/month, depending on API traffic and testing."`
  2. `"I usually inspect token usage, request frequency, rate-limit headers, and model selection. Then I look into batching, caching, and routing simpler tasks to smaller models."`
  3. `"I'd love to see support for comparing actual versus estimated API costs, along with routing recommendations based on latency, quality, and budget rather than cost alone."`
- **Most surprising thing they said:** Higher-usage builders already know caching, batching, and routing — what they lack is a feedback loop comparing *estimated* pre-launch costs against *actual* invoice usage, plus multi-factor routing trade-offs (latency and quality alongside budget).
- **What it changed in TokenTrim:** Logged as post-MVP roadmap items (not yet deployed): (1) CSV/invoice upload to compare projected TokenTrim savings against actual billed spend, and (2) optional latency/quality/budget weighting pills in the recommendation ranking.

---

### Synthesis Across All 3 Conversations
- **Recurring theme #1 (P. + R.):** Both want plain-English explanations of *why* a recommended model fits a given task (especially input vs. output cost impact and beginner-friendly task guidance). Planned for the Dec 23 UI polish pass.
- **Recurring theme #2 (P. + H.):** Both asked to reconcile *estimated* savings against *actual* billed API usage over time — natural next step toward Meterline's production metering product.
- **Catalog observation (P. + R.):** Both reference legacy `GPT-4o-mini` in active projects; TokenTrim intentionally maps legacy aliases in `/api/intake` to the verified Dec 2026 catalog (`PRICING_SOURCES.md`), and a clearer helper note on the form will reduce confusion.
