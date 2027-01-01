# Email — placeholder only, nothing is wired

The two places email will be needed are **built and marked in the code**, but no provider is
installed and nothing is sent today. This is deliberate: the sending account has to be created by the
site owner, then its key goes into the environment.

## Where the hooks are

| Need | File | What happens today |
| --- | --- | --- |
| Password reset | `src/app/actions.ts` → `forgotAction` | The reset token is created, the message is composed with `resetEmail()`, `sendEmail()` records that it was skipped. The page still answers "sent" for every address, so accounts cannot be enumerated. |
| Signup verification | `src/app/actions.ts` → `registerAction` | Signup works exactly as before. No verification gate. `verifyEmail()` is ready for when a provider exists. |
| The sender itself | `src/lib/email.ts` | `sendEmail()` returns `{ ok: false, reason: "not_configured" }` until `EMAIL_PROVIDER_API_KEY` and `EMAIL_FROM` are set. It never logs a message body (a reset link is a secret). |

## What the owner has to create

1. **A sending account.** Either a transactional provider (Resend, Postmark, Mailgun, SendGrid…) or an
   SMTP mailbox on a domain he owns. A provider needs the domain verified (SPF + DKIM records) so mail
   does not land in spam.
2. **The credentials**, added to the Vercel project's environment variables:

```
EMAIL_PROVIDER_API_KEY="..."      # the provider's API key (or SMTP password)
EMAIL_FROM="BODA FITNESS <no-reply@his-domain.com>"
NEXT_PUBLIC_SITE_URL="https://boda-fitness.vercel.app"
```

3. **The transport**, in `src/lib/email.ts`: the `TODO(email)` branch is the only place that changes —
   one `fetch` to the provider's send endpoint (or an SMTP call). No provider SDK is in
   `package.json`, so adding one is a decision, not a surprise.

## What is already right about the flow

- Reset tokens are random (24 bytes), stored only as a SHA-256 hash, expire in one hour and are
  single-use.
- The reset page (`/reset-password/[token]`) exists and works.
- Nothing in the current signup or login path depends on email, so turning it on later cannot lock
  anyone out.
