"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/actions";

const sel = "input";
export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, null);
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="font-display text-3xl font-extrabold">إنشاء حساب</h1>
      <p className="mt-2 max-w-xl text-sm leading-7 text-[#9aa3af]">
        البيانات دي بتظبط المحتوى اللي تشوفه. مش بنستخدم الطول والوزن لوحدهم للحكم على صحتك، والخطة الشخصية الطبية تحتاج مختص.
      </p>
      <form action={action} className="mt-7 grid gap-4 sm:grid-cols-2">
        <div><label className="label mb-1.5 block">الاسم</label><input name="name" required className="input" /></div>
        <div><label className="label mb-1.5 block">البريد الإلكتروني</label><input name="email" type="email" required className="input" /></div>
        <div><label className="label mb-1.5 block">كلمة المرور (8 حروف على الأقل)</label><input name="password" type="password" required minLength={8} className="input" /></div>
        <div><label className="label mb-1.5 block">العمر</label><input name="age" type="number" min={10} max={90} className="input" /></div>
        <div>
          <label className="label mb-1.5 block">الجنس</label>
          <select name="gender" className={sel}><option value="">—</option><option value="male">ذكر</option><option value="female">أنثى</option></select>
        </div>
        <div><label className="label mb-1.5 block">الطول (سم)</label><input name="heightCm" type="number" min={120} max={220} className="input" /></div>
        <div><label className="label mb-1.5 block">الوزن الحالي (كجم)</label><input name="weightKg" type="number" step="0.1" min={30} max={250} className="input" /></div>
        <div>
          <label className="label mb-1.5 block">مستوى النشاط</label>
          <select name="activityLevel" className={sel}><option value="">—</option><option value="low">قليل الحركة</option><option value="moderate">متوسط</option><option value="high">نشيط</option></select>
        </div>
        <div>
          <label className="label mb-1.5 block">الخبرة الرياضية</label>
          <select name="experience" className={sel}><option value="">—</option><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option></select>
        </div>
        <div>
          <label className="label mb-1.5 block">مكان التمرين</label>
          <select name="workoutPlace" className={sel}><option value="">—</option><option value="home">المنزل</option><option value="gym">الجيم</option><option value="both">الاثنين</option></select>
        </div>
        <div><label className="label mb-1.5 block">أيام التدريب أسبوعيًا</label><input name="daysPerWeek" type="number" min={1} max={7} className="input" /></div>
        <div>
          <label className="label mb-1.5 block">هدفك</label>
          <select name="goal" className={sel}><option value="">—</option><option value="fitness">لياقة عامة</option><option value="strength">قوة</option><option value="muscle">زيادة عضل</option><option value="health">صحة وتغذية</option></select>
        </div>
        <div className="sm:col-span-2">
          <label className="label mb-1.5 block">حساسية أو قيود غذائية</label>
          <input name="dietaryNotes" className="input" placeholder="مثال: لاكتوز، مكسرات، نباتي..." />
        </div>
        <div className="sm:col-span-2">
          <label className="label mb-2 block">أنواع تمارين مفضلة</label>
          <div className="flex flex-wrap gap-2 text-xs">
            {["قوة", "كارديو", "منزل", "جيم", "مرونة"].map((x) => (
              <label key={x} className="chip cursor-pointer">
                <input type="checkbox" name="preferredTypes" value={x} className="me-1 accent-[#39d98a]" /> {x}
              </label>
            ))}
          </div>
        </div>
        {state?.error === "exists" && <p className="sm:col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">البريد مسجل بالفعل. جرّب تسجيل الدخول.</p>}
        {state?.error === "weak" && <p className="sm:col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">كلمة المرور لازم 8 حروف على الأقل.</p>}
        <div className="sm:col-span-2 flex items-center justify-between">
          <Link href="/login" className="text-xs text-[#9aa3af] hover:text-white">عندك حساب؟ سجّل الدخول</Link>
          <button disabled={pending} className="btn-primary">{pending ? "..." : "إنشاء الحساب"}</button>
        </div>
      </form>
    </div>
  );
}
