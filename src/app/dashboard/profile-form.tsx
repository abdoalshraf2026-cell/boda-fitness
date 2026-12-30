"use client";
import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions";
export function ProfileForm({ user, lang }: { user: any; lang: "ar" | "en" }) {
  const [state, action, pending] = useActionState(updateProfileAction, null);
  return (
    <form action={action} className="mt-3 grid gap-3 sm:grid-cols-2">
      <div><label className="label mb-1 block">الاسم</label><input name="name" defaultValue={user.name} className="input" /></div>
      <div><label className="label mb-1 block">العمر</label><input name="age" type="number" defaultValue={user.age ?? ""} className="input" /></div>
      <div><label className="label mb-1 block">الطول (سم)</label><input name="heightCm" type="number" defaultValue={user.heightCm ?? ""} className="input" /></div>
      <div><label className="label mb-1 block">الوزن (كجم)</label><input name="weightKg" type="number" step="0.1" defaultValue={user.weightKg ?? ""} className="input" /></div>
      <div>
        <label className="label mb-1 block">النشاط</label>
        <select name="activityLevel" defaultValue={user.activityLevel ?? ""} className="input">
          <option value="">—</option><option value="low">قليل</option><option value="moderate">متوسط</option><option value="high">نشيط</option>
        </select>
      </div>
      <div>
        <label className="label mb-1 block">الهدف</label>
        <select name="goal" defaultValue={user.goal ?? ""} className="input">
          <option value="">—</option><option value="maintain">ثبات</option><option value="fat_loss">خسارة دهون</option><option value="muscle">بناء عضل</option>
        </select>
      </div>
      <div className="sm:col-span-2"><label className="label mb-1 block">قيود غذائية</label><input name="dietaryNotes" defaultValue={user.dietaryNotes ?? ""} className="input" /></div>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button disabled={pending} className="btn-primary !px-4 !py-2 text-xs">{pending ? "..." : "حفظ"}</button>
        {state?.ok === "saved" && <span className="text-xs text-[#39d98a]">تم الحفظ</span>}
      </div>
    </form>
  );
}
