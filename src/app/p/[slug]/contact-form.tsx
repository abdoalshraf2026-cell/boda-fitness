"use client";
import { useState } from "react";
export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  return (
    <form
      className="card mt-8 space-y-3 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        const fd = new FormData(e.currentTarget);
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(Object.fromEntries(fd.entries())),
        });
        setState(res.ok ? "ok" : "err");
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="الاسم" className="input" />
        <input name="email" type="email" required placeholder="البريد الإلكتروني" className="input" />
      </div>
      <input name="subject" placeholder="الموضوع" className="input" />
      <textarea name="body" required rows={5} placeholder="رسالتك" className="input" />
      <button disabled={state === "sending"} className="btn-primary">{state === "sending" ? "..." : "إرسال"}</button>
      {state === "ok" && <p className="text-xs text-[#39d98a]">تم الإرسال. شكرًا.</p>}
      {state === "err" && <p className="text-xs text-red-300">حصل خطأ، جرّب تاني.</p>}
    </form>
  );
}
