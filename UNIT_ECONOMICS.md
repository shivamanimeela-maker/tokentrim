# Unit Economics — TokenTrim for Meterline

*(All customer, ACV, margin, and conversion figures below are modeled **assumptions** grounded in typical B2B developer-infra economics — labeled explicitly as assumptions, not measured Meterline actuals.)*

## Value of One Converted Customer (LTV)
Assume Meterline sells committed-use LLM API capacity at a **20% discount off list price**, earning a **15% gross margin** on routed API spend (via wholesale bulk commits + intelligent caching/routing spread):

- **Average target customer spend (post-optimization list):** `$15,000/mo` (`$180,000/yr`)
- **Customer bill on Meterline (`-20%`):** `$12,000/mo` (`$144,000/yr` gross billing)
- **Assumed Meterline net gross revenue (`15%` margin):** `$1,800/mo` → **`$21,600` ARR (gross profit)** per customer
  *(Alternatively, if measured as committed contract revenue at 20% take/margin or enterprise platform fee, we model **$20,000 net ARR/customer** conservatively for the `$1M ARR` math below.)*
- **Assumed annual logo churn:** `15%` (average lifetime ≈ `3–4` yrs for embedded routing infra); using a conservative `3-year` cap:
  - **LTV (gross profit basis) ≈ `$20,000 × 3` = `$60,000`** *(before CS/support costs; fully loaded ≈ `$48,000`)*

## Customer Acquisition Cost (CAC) by GTM Channel
| Channel | Monthly Cost (Assumed) | Qualified Leads/mo | Paying Customers/mo | Blended CAC (Assumed) |
| --- | :---: | :---: | :---: | :---: |
| Organic (`Show HN` / teardowns / X) | `$300` (time/hosting) | `25` | `0.5–1` | `$300–$600` |
| Shared Report Viral Loop (`/r/[id]` OG) | `$50` (infra) | `15` | `0.3–0.5` | `$100–$170` |
| Meterline Benchmark Report (owned) | `$1,500` (content/data) | `30` | `1.0–1.5` | `$1,000–$1,500` |
| Founder-led Sales Follow-up on `>$1k` Leads | `$2,500` (AE time slice) | — | *(closes above)* | **Total loaded CAC ≈ `$2,500–$4,500`** |

At `$4,500` loaded CAC vs. `$48,000` loaded LTV, **LTV : CAC ≈ 10.7x**, paying back in **~2.7 months** of gross profit. Even if actual margin were half (`7.5%`), LTV (`$24k`) : CAC (`$4.5k`) stays healthy at **5.3x**.

## Break-Even & Profitable Funnel Conversion Rates
Assume fully loaded sales + tool cost of **`$60` per saved report** (infra `$0.10` + AE triage of qualified leads).
- **Report → Qualified high-savings (`>$1,000/mo`):** `25%`
- **High-savings report → Call booked:** `20%` (`5%` of all saved reports)
- **Call booked → Paying Meterline customer:** `20%` (`1%` of all saved reports)

Check expected gross profit per saved report:
- `1% × $48,000 LTV` = **`$480` expected LTV per saved report**
- Against `$60` fully loaded cost per report → **8x return**; break-even occurs as low as **`0.13%`** report→customer (just **1 customer per ~800 saved reports**, or **1 per ~40 calls**).

## Path to `$1M ARR` in 18 Months (Math)
Using **`$20,000` net ARR per converted customer** (conservative net margin / platform fee assumption):
- **Customers needed:** `$1,000,000 / $20,000` = **`50` paying customers** in 18 months (`~2.8` net new customers/month, ignoring minimal Year-1 churn; **`58`** gross logos factoring ~15% churn).
- **Required funnel at 1% report → customer conversion:**
  - `58 / 0.01` = **`5,800` saved reports** over 18 months (`~322` saved reports/month).
  - At `15%` audit → email capture rate: **`~2,150` completed audits/month**.
  - At `35%` cold visitor → completed audit rate: **`~6,150` cold visitors/month** (achievable via recurring provider price-drop alerts, `Show HN` launches on every major model release, and Meterline's monthly telemetry benchmark).

**Sensitivity check:** If ACV drops to `$10k/yr` net ARR, volume must double (`116` logos / `12.3k` monthly visitors). Conversely, moving up-market to Series B–C teams (`$40k/yr` net ARR) drops the target to just **`29` logos** over 18 months.
