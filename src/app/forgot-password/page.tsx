import Link from "next/link";
import { SUPPORT_TELEGRAM_DISPLAY, SUPPORT_TELEGRAM_URL } from "@/lib/support";

export const metadata = { title: "استعادة كلمة المرور" };

export default function ForgotPage() {
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-7 text-center">
        <h1 className="font-display text-2xl font-extrabold">استعادة كلمة المرور</h1>
        <p className="mt-3 text-sm leading-7 text-[#9aa3af]">
          لو نسيت كلمة المرور، كلّم الإدارة على تيليجرام وهي تعيّنلك كلمة مرور جديدة في دقيقة.
        </p>

        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 w-full !py-3.5 text-sm"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M21.9 4.3 18.6 20c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-4.9 9-8.1c.4-.3-.1-.5-.6-.2L6.1 12.9l-4.7-1.5c-1-.3-1-1 .2-1.5l18.4-7.1c.9-.3 1.6.2 1.4 1.5Z" />
          </svg>
          تواصل مع الإدارة
        </a>

        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="mt-3 inline-block font-display text-lg font-extrabold text-[#39d98a] hover:underline"
        >
          {SUPPORT_TELEGRAM_DISPLAY}
        </a>

        <p className="mt-4 text-[11px] leading-6 text-[#6b7280]">
          اضغط على المعرّف وافتح المحادثة، وقول للإدارة إنك نسيت كلمة المرور وحابب واحدة جديدة.
        </p>

        <Link href="/login" className="mt-5 inline-block text-xs text-[#9aa3af] hover:text-white">
          رجوع لتسجيل الدخول
        </Link>
      </div>
    </div>
  );
}
