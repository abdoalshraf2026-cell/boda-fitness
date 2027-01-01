/**
 * Email transport.
 *
 * Nothing is sent until the site owner creates a sending account and sets:
 *   EMAIL_PROVIDER_API_KEY  the provider's API key
 *   EMAIL_FROM              the verified sender, e.g. "BODA FITNESS <no-reply@his-domain.com>"
 *   EMAIL_PROVIDER          optional, defaults to "resend"
 * Until then `emailConfigured()` is false and the reset flow tells the student the
 * truth instead of pretending a message went out (see forgotAction).
 *
 * Only the password-reset message uses this today. See docs/email-setup.md.
 */

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type EmailResult = { ok: true; id?: string } | { ok: false; reason: "not_configured" | "failed"; detail?: string };

export function emailConfigured(): boolean {
  return Boolean(process.env.EMAIL_PROVIDER_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const key = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    // Never log the body: it carries a reset token.
    console.warn(`[email] not configured — skipped "${message.subject}" to ${message.to}`);
    return { ok: false, reason: "not_configured" };
  }

  const provider = (process.env.EMAIL_PROVIDER || "resend").toLowerCase();
  if (provider !== "resend") {
    console.error(`[email] unsupported provider "${provider}" — only "resend" is implemented`);
    return { ok: false, reason: "failed", detail: "unsupported_provider" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[email] provider rejected "${message.subject}" with ${res.status}: ${detail.slice(0, 300)}`);
      return { ok: false, reason: "failed", detail: `http_${res.status}` };
    }
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: data?.id };
  } catch (err) {
    console.error("[email] network failure:", err instanceof Error ? err.message : "unknown");
    return { ok: false, reason: "failed", detail: "network" };
  }
}

export function siteUrl(): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL;
  if (!base) return "http://localhost:3000";
  return base.startsWith("http") ? base.replace(/\/$/, "") : `https://${base.replace(/\/$/, "")}`;
}

export function resetEmail(to: string, name: string, link: string): EmailMessage {
  return {
    to,
    subject: "استعادة كلمة المرور — BODA FITNESS",
    text: `أهلًا ${name}،\n\nلتعيين كلمة مرور جديدة افتح اللينك ده (صالح لمدة ساعة):\n${link}\n\nلو مش إنت اللي طلبت، تجاهل الرسالة.`,
  };
}
