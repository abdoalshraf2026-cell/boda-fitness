"use client";
import { use, useActionState } from "react";
import { resetAction } from "@/app/actions";
export default function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [state, action, pending] = useActionState(resetAction, null);
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-7">
        <h1 className="font-display text-2xl font-extrabold">كلمة مرور جديدة</h1>
        <form action={action} className="mt-5 space-y-3">
          <input type="hidden" name="token" value={token} />
          <input name="password" type="password" minLength={8} required className="input" placeholder="كلمة المرور الجديدة" />
          <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "حفظ"}</button>
        </form>
        {state?.ok === "done" && <p className="mt-3 text-xs text-[#39d98a]">تم التغيير. تقدر تسجل الدخول الآن.</p>}
        {state?.error && <p className="mt-3 text-xs text-red-300">الرابط غير صالح أو منتهي.</p>}
      </div>
    </div>
  );
}
