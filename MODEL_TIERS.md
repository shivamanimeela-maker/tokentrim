# Model Quality Tiers

TokenTrim maps each model to a quality tier (`3 = Frontier`, `2 = Mid-tier`, `1 = Budget / Small`) **per task type** rather than using a single global score. A model that is "Mid-tier" for complex multi-step agents can safely be "Frontier-equivalent" for simple ticket classification or extraction.

## Sources Used
- OpenAI API & model docs: https://openai.com/api/pricing/
- Anthropic Claude docs & pricing: https://docs.anthropic.com/en/docs/about-claude/pricing
- Google Gemini API docs: https://ai.google.dev/gemini-api/docs/pricing
- Mistral AI pricing & model overview: https://mistral.ai/pricing
- DeepSeek V4 API docs: https://api-docs.deepseek.com/quick_start/pricing
- Together AI serverless model catalog: https://www.together.ai/pricing
- General task-capability reference: LMSYS Chatbot Arena / SWE-bench public tier groupings (note: we did **not** scrape exact numeric Elo scores on 2026-12-21; tiers represent relative capability bands backed by each provider's flagship/mid/small positioning).

## Per-Task Tier Matrix

| Model | Chat | Classification / Extraction | Summarisation | Code Gen | RAG / Q&A | Agentic / Multi-step |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 |
| GPT-6.2 Sol | 2 | 3 | 3 | 2 | 2 | 2 |
| GPT-6 Luna | 1 | 2 | 2 | 1 | 1 | 1 |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 |
| Claude Sonnet 5.5 | 2 | 3 | 3 | 2 | 2 | 2 |
| Claude Haiku 5.5 | 1 | 2 | 2 | 1 | 1 | 1 |
| Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 |
| Gemini 4 Hydrogen | 2 | 3 | 3 | 2 | 2 | 2 |
| Gemini 3.1 Flash-Lite | 1 | 2 | 2 | 1 | 1 | 1 |
| Mistral Large 4 | 3 | 3 | 3 | 2 | 3 | 2 |
| Mistral Small 4 | 2 | 2 | 2 | 1 | 2 | 1 |
| Ministral 3B | 1 | 1 | 1 | 1 | 1 | 1 |
| DeepSeek V4 Pro (Peak) | 3 | 3 | 3 | 3 | 3 | 3 |
| DeepSeek Flash (Peak) | 2 | 2 | 2 | 2 | 2 | 2 |
| DeepSeek Flash (Off-Peak) | 2 | 2 | 2 | 1* | 2 | 1* |
| Llama 3.3 70B Instruct | 2 | 2 | 2 | 2 | 2 | 1 |
| Llama 3.1 8B Turbo | 1 | 1 | 1 | 1 | 1 | 1 |
| Llama 3.2 3B Instruct | 1 | 1 | 1 | 1 | 1 | 1 |

## Where Judgment Was Applied (Read This!)
1. **Task-dependent promotion on classification & summarisation:** Mid-tier models (`GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`) are promoted to Tier `3` for structured classification/extraction and summarisation because bounded tasks show diminishing returns on ultra-frontier models.
2. **Conservative downgrade on coding & agentic loops:** Small models (`GPT-6 Luna`, `Claude Haiku 5.5`, `Mistral Small 4`, `Llama 8B/3B`) stay at Tier `1` for `code_generation` and `agentic_multistep` so TokenTrim never recklessly tells a team to move multi-file coding agents onto a tiny model.
3. **Mistral Large 4 at Tier `2` for Code/Agentic:** Despite flagship positioning for chat/RAG, priced 6–11x below OpenAI/Anthropic flagships; placed conservatively at Tier `2` for code generation and agentic workflows until verified on the user's own eval set.
4. **DeepSeek Flash Off-Peak marked `1*` on interactive Code/Agentic:** Identical weights to Peak Flash, downgraded to `1` strictly for latency-sensitive interactive coding/agentic tasks because waiting for off-peak UTC windows hurts developer turnaround.
5. **Eval disclaimer:** Every recommendation UI card advises teams to run **50 representative prompts** before full production cutover.
