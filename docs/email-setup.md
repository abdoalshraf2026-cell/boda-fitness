# Password recovery and email

> **Current behaviour (changed 2026-01-01):** the forgot-password page no longer asks for an email.
> It shows «تواصل مع الإدارة» and a tappable handle that opens the admin's Telegram
> (`src/lib/support.ts`, one value: `NEXT_PUBLIC_SUPPORT_TELEGRAM`). Students get a new password from
> the admin panel, which needs no provider. The email path below is dormant: the code is complete and
> nothing on the site mentions email.

There are two ways a student gets back into their account, and only one of them needs anything from you.

## 1. The admin path (works today, no email provider)

`/admin/users` → open a student → **تعيين كلمة مرور جديدة**. Type a password (8+ characters) or press
**ولّد كلمة** to generate one, press **تعيين**, and the panel shows the password so you can send it to
them yourself. Setting it signs that student out everywhere and kills any pending reset link.

Code: `adminSetPassword` in `src/app/admin/actions.ts`, form in
`src/app/admin/[entity]/[id]/password-form.tsx`.

## 2. The email path (wired, needs a sending account)

`/forgot-password` creates a single-use token (24 random bytes, stored only as a SHA-256 hash, valid one
hour) and sends the link through `src/lib/email.ts`.

**What you have to create — one account, three fields:**

1. An account at a transactional email provider. The transport implemented is **Resend**
   (resend.com): sign up, then **Domains → Add domain** and put the DNS records it gives you (SPF and
   DKIM) on the domain you want to send from. Without a verified domain, mail from a free address will
   land in spam or be refused.
2. Add these to the Vercel project's environment variables (Production, Preview, Development):

```
EMAIL_PROVIDER_API_KEY="re_..."                              # Resend → API Keys → Create
EMAIL_FROM="BODA FITNESS <no-reply@your-domain.com>"         # must be on the verified domain
EMAIL_PROVIDER="resend"                                      # optional, this is the default
```

That is all: no code change, no deploy of new logic. The next deploy after the variables exist turns the
email path on.

**Until then the site tells the truth.** With no provider configured, `/forgot-password` says the platform
is not connected to an email service yet and to ask the admin for a new password — it does not answer
"sent" and send nothing. With a provider configured but the send failing, it says so and points at the
admin path too. The answer is identical whether or not the address exists, so accounts cannot be probed.

## Notes

- Only the reset message uses the transport today. Signup does not require verification, so accounts
  work exactly as before.
- Nothing logs a message body: a reset link is a secret.
- `src/lib/email.ts` is the single place that talks to the provider.
