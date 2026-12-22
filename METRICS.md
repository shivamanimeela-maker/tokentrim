# Metrics — TokenTrim

A free LLM bill calculator is used **a few times a year** (around invoice shock, model launches, or funding/margin reviews). Optimizing for Daily Active Users (DAU) would push us toward gimmicks and spammy reminders instead of real revenue pipeline.

## North Star Metric
**Monthly Qualified High-Savings Reports Saved (`>$1,000/mo` projected savings)**

**Why:** TokenTrim is a lead-generation product for Meterline. A visitor bouncing after dragging sliders creates zero business value; an already-lean hobbyist saving `$2/mo` won't buy committed capacity. A *saved report* with `>$1,000/mo` in verified, non-double-counted savings measures both genuine user trust (they gave an email to share it internally) and sales-ready Meterline pipeline.

## 3 Input Metrics That Drive It
1. **Landing → Completed Audit Rate** *(target: `>= 30%`)*: Share of cold visitors who either modify a workload line, run plain-English intake, or load a preset and scroll to the lever chart.
2. **Intake Completion & Apply Rate** *(target: `>= 65%` of intake submits)*: Share of `/api/intake` calls returning schema-valid JSON that users actually click **Apply & calculate** on (directly tracks prompt quality, latency, and fallback health).
3. **High-Savings Audit → Report Save & Share Rate** *(target: `>= 20%`)*: Share of `>$1,000/mo` audits that convert into an email save or `/r/[id]` link copy (measures credibility of numbers & strength of OG share loop).

## What I'd Instrument First (Day 1 Analytics)
Zero heavy third-party cookies—five lightweight, privacy-safe server/client events (PostHog or Vercel Analytics):
- `audit_started` (source: `manual` | `preset` | `ai_intake`)
- `intake_result` (`ok` | `fallback_reason`, latency ms, count of `inferredFields`)
- `results_viewed` (spend bucket, `high_savings` / `already_efficient` flag)
- `report_saved` (spend band, `email_sent` bool, high-savings bool)
- `share_link_opened` (`referrer`, converted to new `audit_started`?)

## What Number Would Make Me Change Direction
If **1,000+ cold visitors** complete audits and **< 5% of `>$1,000/mo` users save/email their report** (or **< 10% of saved high-savings reports book a call** after follow-up), the bottleneck isn't traffic—it's **trust**. I would pivot immediately from marketing distribution to adding verifiable proof: CSV console-billing import (real tokens instead of estimates) and a side-by-side live prompt spot-check comparing current vs. recommended model outputs.
