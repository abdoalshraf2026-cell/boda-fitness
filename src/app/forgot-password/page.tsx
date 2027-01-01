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
          اكتب بريدك وهنبعتلك رابط إعادة تعيين صالح لمدة ساعة. ولو الإيميل مش متظبط على المنصة، كلّم إدارة المنصة وهي تعيّنلك كلمة مرور جديدة من لوحة الإدارة.
        </p>
        <form action={action} className="mt-5 space-y-3">
          <input name="email" type="email" required className="input" placeholder="you@example.com" />
          <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "أرسل الطلب"}</button>
        </form>
        {state?.ok === "sent" && (
          <p className="mt-3 rounded-lg bg-[#39d98a]/10 px-3 py-2 text-xs leading-6 text-[#39d98a]">
            لو البريد ده مسجل عندنا، هيوصلك رابط إعادة التعيين على إيميلك خلال دقايق. بص في السبام لو مش لقيته.
          </p>
        )}
        {state?.ok === "no_email" && (
          <p className="mt-3 rounded-lg bg-[#ff9f43]/10 px-3 py-2 text-xs leading-6 text-[#ff9f43]">
            المنصة لسه مش موصولة بخدمة إيميل، فالرابط مش هيتبعت لوحده. كلّم إدارة المنصة أو المدرب، وهو يعيّنلك كلمة مرور جديدة من لوحة الإدارة في دقيقة.
          </p>
        )}
        {state?.error === "send_failed" && (
          <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs leading-6 text-red-300">
            حصلت مشكلة في إرسال الإيميل. جرّب تاني بعد شوية، أو كلّم إدارة المنصة تعيّنلك كلمة مرور جديدة.
          </p>
        )}
      </div>
    </div>
  );
}
