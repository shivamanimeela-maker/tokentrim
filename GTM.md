# Go-To-Market Plan — TokenTrim

## Exact Target User
**Technical Co-founder, CTO, or Head of Platform Engineering at a Seed to Series B B2B SaaS or AI-native product company (10–80 employees)** spending **$5,000 to $100,000/month** on OpenAI, Anthropic, or Gemini APIs. They own gross margin and cloud COGS, ship fast on one default flagship model, and do not yet have a dedicated ML infra or FinOps team.

## The Trigger Moment
They just opened their monthly LLM invoice (or a board-deck margin review) and noticed API spend grew faster than revenue—or an enterprise customer pushed back on pricing. They immediately search Google/Perplexity/HN for:
- *"reduce OpenAI / Claude API costs without losing quality"*
- *"LLM prompt caching calculator"*
- *"GPT vs Claude vs Gemini cost comparison"*
- *"open source LLM routing savings"*

## Where They Spend Time Online
- **Communities:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/SaaS`, `r/startups`, Indie Hackers, Y Combinator Bookface/Slack alumni groups
- **Newsletters:** *Latent Space*, *TLDR AI*, *Ben's Bites*, *ByteByteGo*, *The Pragmatic Engineer*
- **Discords / X Lists:** Latent Space Discord, LangChain / LlamaIndex Discords, Supabase & Vercel community servers, X lists of AI infra builders (`@swyx`, `@simonw`, `@karpathy` replies)

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 (30 users): Direct warm & cold teardowns.** Run 15–20 public estimates of common AI SaaS architectures (support bot, PR reviewer, ticket classifier) using TokenTrim. Post anonymized shareable `/r/[id]` links in founder Slack/Discord channels and reply helpfully to LLM-cost complaint threads on X and Reddit.
2. **Days 8–15 (35 users): `Show HN` + Dev Community post.** Publish a transparent engineering write-up (*"Why we kept AI out of our LLM cost calculator — and how caching + batching actually interact"*) linking directly to TokenTrim and `MODEL_TIERS.md` so skeptics verify every number.
3. **Days 16–23 (20 users): Open-source GitHub README & pricing repo.** Keep `PRICING_SOURCES.md` freshly updated weekly; submit links to *awesome-llm-apps* and FinOps engineering checklists.
4. **Days 24–30 (15 users): Shared-report loop.** Every saved report generates a rich OG card (`$38,563/yr saved`) designed for Slack `#engineering` and `#finance` screenshots—each share invites a peer to click *"Audit your own stack →"*.

## One Distribution Channel Only Meterline Can Use
**Meterline's live gateway telemetry benchmark.** Because Meterline actually routes committed-use traffic across providers, it can publish a monthly *"State of Overpaying on LLMs"* dataset (e.g., aggregate anonymous % of calls hitting frontier models that passed equal-quality evals on mid/small tiers) with a one-click CTA straight into TokenTrim. No standalone calculator blog owns real routing volume to back its benchmarks.

## What Good Week-1 Numbers Look Like
- **300–500** unique cold visitors (from `Show HN` + 2–3 communities)
- **90–150** completed audits (`>= 30%` landing → meaningful workload edit/run)
- **20–30** saved email reports (`>= 15–20%` of completed audits)
- **5–8** high-savings reports (`>$1,000/mo`) flagged for Meterline review
- **2–4** discovery calls booked in Week 1
