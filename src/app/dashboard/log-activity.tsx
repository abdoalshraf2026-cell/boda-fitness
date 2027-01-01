"use client";
import { useState } from "react";
import { logActivityAction } from "@/app/activity/actions";
import { ACTIVITY_KINDS } from "@/lib/activity";

export function LogActivity({ lang }: { lang: "ar" | "en" }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ar = lang === "ar";

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-secondary !px-3 !py-2 text-[11px]">
        {ar ? "سجّل نشاط" : "Log activity"}
      </button>
    );
  }

  return (
    <form
      action={async (fd) => {
        setBusy(true);
        await logActivityAction(fd);
        setBusy(false);
        setOpen(false);
      }}
      className="mt-3 flex w-full flex-wrap items-end gap-2 rounded-xl border border-[#2c3038] bg-[#15171b] p-3"
    >
      <div>
        <label className="label mb-1 block">{ar ? "النوع" : "Type"}</label>
        <select name="kind" className="input !py-2 text-xs" defaultValue="cardio">
          {ACTIVITY_KINDS.map((k) => (
            <option key={k.key} value={k.key}>
              {ar ? k.ar : k.en}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label mb-1 block">{ar ? "الدقايق" : "Minutes"}</label>
        <input name="minutes" type="number" min={1} max={600} required defaultValue={30} className="input w-24 !py-2 text-xs" />
      </div>
      <div className="min-w-[140px] flex-1">
        <label className="label mb-1 block">{ar ? "ملاحظة (اختياري)" : "Note (optional)"}</label>
        <input name="note" className="input !py-2 text-xs" placeholder={ar ? "مثال: مشي في النادي" : "e.g. treadmill walk"} />
      </div>
      <button disabled={busy} className="btn-primary !px-4 !py-2 text-xs">
        {busy ? "..." : ar ? "حفظ" : "Save"}
      </button>
      <button type="button" onClick={() => setOpen(false)} className="btn-ghost !px-3 !py-2 text-xs">
        {ar ? "إلغاء" : "Cancel"}
      </button>
    </form>
  );
}
