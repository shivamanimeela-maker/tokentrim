# Pricing Sources

All token rates in `src/lib/models.ts` are USD per **1 million tokens**, verified from official provider pricing documentation on **2026-12-21**.

## OpenAI
- `gpt-6.3-astra`: input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-21
- `gpt-6.2-sol`: input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-21
- `gpt-6-luna`: input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-21
- Prompt caching: write (30m default TTL) 1.25x input (`$10.00` / `$2.50` / `$0.125`) / read `$0.40` / `$0.10` / `$0.01` per 1M tokens (min 1,024 tokens) — https://openai.com/api/pricing/ — checked 2026-12-21
- Batch API: 50% off standard rates (stacks with prompt caching); short context <= 272K tokens modeled — https://openai.com/api/pricing/ — checked 2026-12-21

## Anthropic
- `claude-fable-5.2`: input $8.00 / output $40.00 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21
- `claude-opus-5.5`: input $4.00 / output $20.00 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21
- `claude-sonnet-5.5`: input $2.00 / output $10.00 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21
- `claude-haiku-5.5` (<= 100K tokens): input $0.10 / output $0.50 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21
- Prompt caching: write (5m TTL) 1.25x input / read 0.025x (Fable 5.2: `$0.20`), 0.05x (Opus/Sonnet 5.5: `$0.20` / `$0.10`), 0.10x (Haiku 5.5: `$0.01`) per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21
- Message Batches API: 50% off all token categories (stacks with prompt caching) — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-21

## Google (Gemini)
- `gemini-4-carbon`: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- `gemini-4-hydrogen`: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- `gemini-3.1-flash-lite`: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Prompt caching: implicit caching (no hourly storage fee), read `$0.40` (Carbon, conservative 0.10x), `$0.075` (Hydrogen, 0.05x), `$0.025` (Flash-Lite, 0.10x) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Batch API: 50% off standard token rates — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21

## Mistral AI
- `mistral-large-4`: input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-21
- `mistral-small-4`: input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-21
- `ministral-3b`: input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-21
- Prompt caching: read ~0.10x input on Large 4 (`$0.07`) and Small 4 (`$0.015`); not modeled on Ministral 3B — https://mistral.ai/pricing — checked 2026-12-21
- Batch API: ~50% discount on eligible endpoints — https://mistral.ai/pricing — checked 2026-12-21

## DeepSeek
- `deepseek-v4-pro` (Peak hours): input (miss) $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- `deepseek-flash` (DeepSeek-V4.1-Flash, Peak hours): input (miss) $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- `deepseek-flash-offpeak` (Off-Peak window, 50% off): input (miss) $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- Prompt caching: hit `$0.044` (V4 Pro Peak), `$0.006` (Flash Peak), `$0.003` (Flash Off-Peak); no separate cache-write surcharge or 24h Batch API listed — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- *Transparency note:* DeepSeek currently exposes 2 distinct V4 models (`v4-pro`, `flash`) plus dynamic Peak/Off-Peak billing (Peak: 01–04 & 06–10 UTC Mon–Fri). We represent Off-Peak Flash as a scheduling tier rather than inventing a fictional 3rd model.

## Together AI (Hosted Open-Weight Llama)
- `llama-3.3-70b-instruct`: input $0.88 / output $0.88 per 1M tokens (serverless reference rate) — https://www.together.ai/pricing — checked 2026-12-21
- `llama-3.1-8b-turbo`: input $0.18 / output $0.18 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-21
- `llama-3.2-3b-instruct`: input $0.06 / output $0.06 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-21
- Prompt caching: not modeled (`null`); Batch API: up to 50% off eligible serverless models (non-stacking) — https://www.together.ai/pricing — checked 2026-12-21
- *Transparency note:* Groq transitioned direct self-serve Meta Llama models (8B/70B) to Enterprise/Contact Sales pricing, so Together AI is used as our hosted open-weight provider with published per-token reference rates.

## Engine Modeling Assumptions
- **Prompt caching steady-state:** Assumes 95% cache hit / 5% cold cache write across `repeatedPrefixShare` whenever prefix tokens meet `minCacheTokens` (default 1,024 tokens).
- **Meterline committed capacity:** Flat **20%** discount applied on top of the post-optimization list-price monthly bill (per assignment specification).
