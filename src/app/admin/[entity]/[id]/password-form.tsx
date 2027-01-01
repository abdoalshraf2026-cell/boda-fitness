"use client";
import { useState } from "react";
import { adminSetPassword } from "@/app/admin/actions";

export function AdminPasswordForm({ userId, email }: { userId: string; email?: string | null }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function generate() {
    const chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const arr = new Uint32Array(12);
    crypto.getRandomValues(arr);
    setPassword(Array.from(arr, (n) => chars[n % chars.length]).join(""));
    setMsg(null);
  }

  return (
    <div className="mt-8 card p-5">
      <h2 className="font-display text-base font-bold">تعيين كلمة مرور جديدة</h2>
      <p className="mt-1 text-[11px] leading-6 text-[#9aa3af]">
        بيشتغل من غير خدمة إيميل: اكتب كلمة مرور (8 حروف على الأقل) أو ولّد واحدة، ابعت الكلمة للطالب بنفسك،
        وأي جلسة مفتوحة على حسابه هتتقفل. {email ? `الحساب: ${email}` : ""}
      </p>
      <form
        action={async (fd) => {
          setBusy(true);
          setMsg(null);
          const res = await adminSetPassword(userId, fd);
          setBusy(false);
          if (res?.ok) {
            setMsg({ kind: "ok", text: `تم التعيين. ابعت للطالب الكلمة دي: ${password}` });
            setPassword("");
          } else if (res?.error === "weak") {
            setMsg({ kind: "error", text: "كلمة المرور لازم 8 حروف على الأقل." });
          } else {
            setMsg({ kind: "error", text: "ماحصلش التعيين. جرّب تاني." });
          }
        }}
        className="mt-3 flex flex-wrap items-end gap-2"
      >
        <div className="min-w-[220px] flex-1">
          <label className="label mb-1.5 block">كلمة المرور الجديدة</label>
          <input name="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" />
        </div>
        <button type="button" onClick={generate} className="btn-secondary !px-4 !py-2.5 text-xs">ولّد كلمة</button>
        <button disabled={busy || password.length < 8} className="btn-primary !px-4 !py-2.5 text-xs">
          {busy ? "..." : "تعيين"}
        </button>
      </form>
      {msg && (
        <p className={`mt-3 rounded-lg px-3 py-2 text-xs ${msg.kind === "ok" ? "bg-[#39d98a]/10 text-[#39d98a]" : "bg-red-500/10 text-red-300"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
