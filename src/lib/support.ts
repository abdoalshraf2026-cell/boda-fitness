/**
 * Where a student is sent when they cannot get into their account.
 *
 * One value, changed in one place: set NEXT_PUBLIC_SUPPORT_TELEGRAM in the
 * environment (Vercel → Settings → Environment Variables) and every contact
 * link follows. Without it the handle below is used.
 */

const FALLBACK_HANDLE = "Abdo_ai22";

/** The handle without the @, e.g. "Abdo_ai22". */
export const SUPPORT_TELEGRAM_HANDLE = (process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM || FALLBACK_HANDLE).replace(/^@/, "");

/** The handle as it is shown to people. */
export const SUPPORT_TELEGRAM_DISPLAY = `@${SUPPORT_TELEGRAM_HANDLE}`;

/** Where tapping the handle goes. */
export const SUPPORT_TELEGRAM_URL = `https://t.me/${SUPPORT_TELEGRAM_HANDLE}`;
