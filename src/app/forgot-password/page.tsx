"use client";
import { useActionState } from "react";
import { forgotAction } from "@/app/actions";
export default function ForgotPage() {
  const [state, action, pending] = useActionState(forgotAction, null);
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-7">
        <h1 className="font-display text-2xl font-extrabold">استعادة كلمة المرور</h1>
        <p className="mt-2 text-xs leading-6 text-[#9aa3af]">
          اكتب بريدك، وبنتحقق من الحساب. لأن المنصة لسه مش موصولة بخدمة إيميل، طلب الاستعادة بيظهر لإدارة المنصة وهي اللي تبعتلك رابط إعادة التعيين.
        </p>
        <form action={action} className="mt-5 space-y-3">
          <input name="email" type="email" required className="input" placeholder="you@example.com" />
          <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "أرسل الطلب"}</button>
        </form>
        {state?.ok === "sent" && <p className="mt-3 rounded-lg bg-[#39d98a]/10 px-3 py-2 text-xs text-[#39d98a]">تم تسجيل الطلب. لو البريد مسجل، هيوصلك رابط إعادة التعيين من إدارة المنصة.</p>}
      </div>
    </div>
  );
}
