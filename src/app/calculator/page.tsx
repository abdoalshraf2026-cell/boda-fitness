"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { calcTargets, mealSplit, type Activity, type Goal, type Sex } from "@/lib/nutrition";

export default function CalculatorPage() {
  const [sex, setSex] = useState<Sex>("male");
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [activity, setActivity] = useState<Activity>("moderate");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [plans, setPlans] = useState<any[]>([]);
  const [planSlug, setPlanSlug] = useState("");
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.user) return;
        const u = d.user;
        if (u.gender === "female") setSex("female");
        if (u.weightKg) setWeight(u.weightKg);
        if (u.heightCm) setHeight(u.heightCm);
        if (u.age) setAge(u.age);
        if (u.activityLevel === "low" || u.activityLevel === "high" || u.activityLevel === "moderate") setActivity(u.activityLevel);
        if (u.goal === "fat_loss" || u.goal === "muscle") setGoal(u.goal);
      })
      .catch(() => {});
    fetch("/api/plans")
      .then((r) => r.json())
      .then((d) => {
        setPlans(d.plans || []);
        if (d.plans?.[0]) setPlanSlug(d.plans[0].slug);
      })
      .catch(() => {});
  }, []);

  const t = useMemo(() => calcTargets({ sex, weightKg: weight, heightCm: height, age, activity, goal }), [sex, weight, height, age, activity, goal]);
  const split = mealSplit(t.target);
  const plan = plans.find((p) => p.slug === planSlug);

  async function save() {
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gender: sex, weightKg: weight, heightCm: height, age, activityLevel: activity, goal }),
    });
    setSaved(res.ok ? "تم الحفظ في ملفك الشخصي" : "سجّل الدخول الأول عشان نحفظ بياناتك");
  }

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">حاسبة الاحتياج والوجبات</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        احسب احتياجك التقديري بالمعادلة (Mifflin-St Jeor) وشوف توزيع البروتين والكارب والدهون والوجبات. الطول والوزن لوحدهم مش مقياس صحة،
        والحاسبة تعليمية — أي خطة شخصية أو مرتبطة بتغيير الوزن لازم تكون تحت إشراف مختص تغذية.
      </p>

      <div className="mt-7 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label mb-1.5 block">الجنس</label>
              <select value={sex} onChange={(e) => setSex(e.target.value as Sex)} className="input">
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>
            <div>
              <label className="label mb-1.5 block">العمر</label>
              <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label mb-1.5 block">الوزن (كجم)</label>
              <input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label mb-1.5 block">الطول (سم)</label>
              <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label mb-1.5 block">مستوى النشاط</label>
              <select value={activity} onChange={(e) => setActivity(e.target.value as Activity)} className="input">
                <option value="low">قليل الحركة (×1.35)</option>
                <option value="moderate">متوسط (×1.55)</option>
                <option value="high">نشيط (×1.725)</option>
              </select>
            </div>
            <div>
              <label className="label mb-1.5 block">الهدف</label>
              <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)} className="input">
                <option value="maintain">ثبات</option>
                <option value="fat_loss">خسارة دهون تدريجية (-15%)</option>
                <option value="muscle">بناء عضل (+8%)</option>
              </select>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={save} className="btn-primary">احفظ في ملفي</button>
            <Link href="/diets" className="btn-secondary">الأنظمة الغذائية</Link>
          </div>
          {saved && <p className="mt-3 text-xs text-[#39d98a]">{saved}</p>}
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">الأرقام والحساب</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <Stat v={`${t.bmr}`} l="BMR (سعرة)" />
              <Stat v={`${t.tdee}`} l="TDEE (سعرة)" />
              <Stat v={`${t.target}`} l="هدف السعرات" accent />
              <Stat v={`${t.protein} جم`} l="بروتين" />
              <Stat v={`${t.carbs} جم`} l="كارب" />
              <Stat v={`${t.fats} جم`} l="دهون" />
            </div>
            <p className="mt-4 text-[11px] leading-6 text-[#6b7280]">
              BMR = 10×الوزن + 6.25×الطول − 5×العمر {sex === "male" ? "+ 5" : "− 161"} = {t.bmr} سعرة. TDEE = BMR × معامل النشاط = {t.tdee} سعرة.
              {goal === "fat_loss" ? ` خسارة الدهون بخصم 15% فقط، وبحد أدنى ${sex === "male" ? 1500 : 1200} سعرة${t.floorApplied ? " (تم تطبيق الحد الأدنى)" : ""}.` : goal === "muscle" ? " زيادة عضل بزيادة 8% فقط." : " الهدف = TDEE للثبات."}
              {" "}مياه تقريبية: {(t.waterMl / 1000).toFixed(1)} لتر/يوم.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">توزيع الوجبات</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <Stat v={`${split.breakfast}`} l="إفطار" />
              <Stat v={`${split.lunch}`} l="غداء" />
              <Stat v={`${split.dinner}`} l="عشاء" />
              <Stat v={`${split.snack}`} l="سناك" />
            </div>
            {plans.length > 0 && (
              <div className="mt-5">
                <label className="label mb-1.5 block">طبّق الأرقام على نظام</label>
                <select value={planSlug} onChange={(e) => setPlanSlug(e.target.value)} className="input">
                  {plans.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.nameAr} — {p.baseKcal} سعرة</option>
                  ))}
                </select>
                {plan && (
                  <div className="mt-3 rounded-xl border border-[#2c3038] bg-[#15171b] p-4 text-sm leading-7 text-[#c7ccd4]">
                    معامل الحصص لنظام «{plan.nameAr}» = {t.target} ÷ {plan.baseKcal} = <b className="text-[#39d98a]">×{(t.target / plan.baseKcal).toFixed(2)}</b>.
                    يعني كل كمية في النظام تتضاعف بالمعامل ده، وبروتين كل وجبة يبقى حوالي {Math.round(t.protein / 4)} جم.
                    <Link href={`/diets/${plan.slug}`} className="ms-2 font-semibold text-[#39d98a]">افتح النظام ←</Link>
                  </div>
                )}
              </div>
            )}
            <p className="mt-4 text-[11px] leading-6 text-[#6b7280]">
              الحاسبة مش بتوعد بنتائج، ومفيش تخسيس موضعي لمنطقة معينة. لو عندك حالة طبية أو بتاخد دوايب، راجع مختص قبل أي تغيير.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ v, l, accent }: { v: string; l: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-[#2c3038] bg-[#15171b] p-3">
      <div className={`font-display text-lg font-extrabold ${accent ? "text-[#39d98a]" : ""}`}>{v}</div>
      <div className="text-[10px] uppercase tracking-wider text-[#9aa3af]">{l}</div>
    </div>
  );
}
