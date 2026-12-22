import { formatUsd } from "./defaults";

export interface EmailSendResult {
  sent: boolean;
  reason?: string;
}

export async function sendReportEmail(params: {
  to: string;
  publicUrl: string;
  currentMonthlyUsd: number;
  annualSavingUsd: number;
  highSavings: boolean;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from || apiKey.startsWith("re_your_")) {
    return { sent: false, reason: "resend_not_configured" };
  }

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <h2 style="margin-bottom:8px">Your TokenTrim LLM Cost Report</h2>
      <p style="color:#475569;font-size:14px;line-height:1.5">
        Current monthly spend: <strong>${formatUsd(params.currentMonthlyUsd, 0)}/mo</strong><br/>
        Projected annual list savings: <strong style="color:#0f766e">${formatUsd(params.annualSavingUsd, 0)}/yr</strong>
      </p>
      <p style="margin:20px 0">
        <a href="${params.publicUrl}" style="display:inline-block;background:#0f766e;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px">
          Open shareable report
        </a>
      </p>
      ${
        params.highSavings
          ? `<p style="font-size:13px;color:#334155;background:#f1f5f9;padding:12px;border-radius:8px">
               <strong>High-savings workload detected (&gt;$1,000/mo).</strong> Reply to schedule a 20-minute committed-capacity review with Meterline for an extra 20% off optimized list rates.
             </p>`
          : ""
      }
      <p style="color:#64748b;font-size:12px;margin-top:24px">
        Public report links strip your email address and company name automatically.
      </p>
    </div>
  `.trim();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: `Your TokenTrim report — ${formatUsd(params.annualSavingUsd, 0)}/yr in savings`,
        html
      })
    });
    if (!res.ok) {
      return { sent: false, reason: `resend_http_${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "resend_network_error" };
  }
}
