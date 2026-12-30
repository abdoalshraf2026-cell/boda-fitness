"use client";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-7">
        <h1 className="font-display text-2xl font-extrabold">تسجيل الدخول</h1>
        <p className="mt-1 text-xs text-[#9aa3af]">أهلًا بيك تاني في BODA FITNESS.</p>
        <form action={action} className="mt-6 space-y-3">
          <div>
            <label className="label mb-1.5 block">البريد الإلكتروني</label>
            <input name="email" type="email" required className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label className="label mb-1.5 block">كلمة المرور</label>
            <input name="password" type="password" required className="input" placeholder="••••••••" />
          </div>
          {state?.error === "bad" && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">البريد أو كلمة المرور غير صحيحة.</p>}
          <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "دخول"}</button>
        </form>
        <div className="mt-4 flex items-center justify-between text-xs text-[#9aa3af]">
          <Link href="/forgot-password" className="hover:text-white">نسيت كلمة المرور؟</Link>
          <Link href="/register" className="text-[#39d98a] hover:underline">حساب جديد</Link>
        </div>
      </div>
    </div>
  );
}
