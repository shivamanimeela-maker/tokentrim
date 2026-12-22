# Automated Tests

## How to Run
```bash
npm ci --legacy-peer-deps
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions executes all four checks automatically on every push to `main` via `.github/workflows/ci.yml`.

## Test Inventory (22 Vitest Tests)

### `tests/cost-engine.test.ts` (12 tests)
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

### `tests/intake.test.ts` (7 tests)
| ID | Description | Area |
| --- | --- | --- |
| T13 | Strips accidental markdown JSON code fences before parsing | Intake Parser |
| T14 | Rejects empty or malformed JSON cleanly with fallback error message | Intake Parser |
| T15 | Rejects hallucinated models and provider mismatches from LLM output | Intake Parser |
| T16 | Deduplicates repeated line IDs returned by the LLM | Intake Parser |
| T17 | Enforces per-IP sliding-window rate limit and resets after window | Abuse Guard |
| T18 | Enforces hard `$5/day` spend cap, settles actual usage, and rolls over at UTC midnight | Cost Safety |
| T19 | Computes conservative positive cost estimate and enforces 2,000-char max intake length | Cost Safety |

### `tests/reports.test.ts` (3 tests)
| ID | Description | Area |
| --- | --- | --- |
| T20 | Proves `toPublicReport()` strips `email`, `companyName`, `role`, and `spendBand` completely | Privacy |
| T21 | Accepts valid lead capture form payloads with optional fields | Lead Validation |
| T22 | Rejects malformed email addresses and empty workload lists | Lead Validation |
