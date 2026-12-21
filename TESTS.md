# Automated Tests

## How to Run
```bash
npm ci
npm run lint
npm run typecheck
npm test
```

GitHub Actions executes all three checks (`lint`, `typecheck`, `test`) automatically on every push to `main` via `.github/workflows/ci.yml`.

## Test Inventory (`tests/cost-engine.test.ts` — 12 Vitest Tests)

| ID | Description | Area |
| --- | --- | --- |
| T01 | Verifies catalog exposes >= 6 providers with flagship, mid, and small tiers | Catalog |
| T02 | Verifies baseline monthly cost math against per-1M token list prices | Cost Engine |
| T03 | **Non-double-counting proof:** verifies `downgrade + caching + batch + routing === totalListSaving` and `current - sum === optimizedListCost` | Cost Engine |
| T04 | Verifies prompt caching is computed on the **recommended** model, never the replaced flagship | Cost Engine |
| T05 | Verifies `must_stay_frontier` never downgrades below Tier 3 | Cost Engine |
| T06 | Verifies `cheapest_that_works` picks the lowest-cost eligible model | Cost Engine |
| T07 | Verifies `$0` caching saving when model lacks cache pricing | Cost Engine |
| T08 | Verifies `batchableShare` at `0%` and `100%` boundaries | Cost Engine |
| T09 | Verifies flat 20% Meterline committed-capacity discount stacks cleanly on optimized list cost | Cost Engine |
| T10 | Verifies `highSavings` (`> $1,000/mo`) and `alreadyEfficient` (`< $50/mo`) flags honestly | Cost Engine |
| T11 | Accepts valid LLM intake JSON and preserves `inferredFields` markers | Zod Intake Schema |
| T12 | Rejects hallucinated model IDs, provider mismatch, and negative request counts | Zod Intake Schema |

*Additional UI/API route tests (Day 3–4) will be added to this table as those layers ship.*
