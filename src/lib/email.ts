/**
 * EMAIL — PLACEHOLDER, NOT WIRED.
 *
 * Nothing here sends mail yet, on purpose. The sending account has to be
 * created by the site owner (a provider account, or SMTP credentials for a
 * mailbox on his own domain), and its key added to the environment. Until that
 * key exists, `sendEmail` records that a message *would* have been sent and
 * returns `{ ok: false, reason: "not_configured" }`.
 *
 * The two call sites are already in place and do nothing harmful today:
 *   - password reset  -> `forgotAction` in `src/app/actions.ts`
 *   - signup verification -> `registerAction` in `src/app/actions.ts` (stub only;
 *     signup is NOT gated on verification, so accounts keep working exactly as
 *     they do now)
 *
 * To wire it: pick a provider, set the env vars listed in `docs/email-setup.md`,
 * and fill in the `transport` branch below. No provider SDK is installed.
 */

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type EmailResult = { ok: true } | { ok: false; reason: "not_configured" | "failed" };

/** True once a provider is configured in the environment. */
export function emailConfigured(): boolean {
  return Boolean(process.env.EMAIL_PROVIDER_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  if (!emailConfigured()) {
    // Never log the body: it can contain a reset token.
    console.warn(`[email] not configured — skipped "${message.subject}" to ${message.to}`);
    return { ok: false, reason: "not_configured" };
  }

  // TODO(email): send through the provider chosen by the owner.
  //   const res = await fetch("https://api.<provider>/emails", { ... })
  //   return res.ok ? { ok: true } : { ok: false, reason: "failed" };
  console.warn(`[email] configured but the transport is not implemented — skipped "${message.subject}"`);
  return { ok: false, reason: "failed" };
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

export function verifyEmail(to: string, name: string, link: string): EmailMessage {
  return {
    to,
    subject: "تأكيد بريدك — BODA FITNESS",
    text: `أهلًا ${name}،\n\nأكد بريدك من اللينك ده:\n${link}`,
  };
}
