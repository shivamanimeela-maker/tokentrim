import { NextResponse } from "next/server";
import { calculateCostReport } from "@/lib/cost-engine";
import { sendReportEmail } from "@/lib/email";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { saveReport } from "@/lib/report-store";
import { LeadRequestSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 5 report saves per 15 minutes per IP to prevent lead-form spam
const reportLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 15 * 60 * 1000
});

function resolveBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (configured && !configured.includes("localhost")) return configured;
  const host = request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Please check your form details.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // Silently discard obvious automated bots filling the hidden honeypot input
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const limit = reportLimiter.check(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  // Recompute report strictly on the server so clients cannot spoof savings figures
  const report = calculateCostReport(parsed.data.workloads);

  let saved;
  try {
    saved = await saveReport({
      email: parsed.data.email,
      companyName: parsed.data.companyName,
      role: parsed.data.role,
      spendBand: parsed.data.spendBand,
      workloads: parsed.data.workloads,
      report
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save report right now." },
      { status: 502 }
    );
  }

  const baseUrl = resolveBaseUrl(request);
  const publicUrl = `${baseUrl}/r/${saved.id}`;

  const emailResult = await sendReportEmail({
    to: parsed.data.email,
    publicUrl,
    currentMonthlyUsd: report.totals.currentMonthlyCost,
    annualSavingUsd: report.totals.totalAnnualListSaving,
    highSavings: report.flags.highSavings
  });

  return NextResponse.json(
    {
      id: saved.id,
      publicUrl,
      storage: saved.storage,
      emailSent: emailResult.sent,
      emailReason: emailResult.reason ?? null
    },
    { status: 201 }
  );
}
