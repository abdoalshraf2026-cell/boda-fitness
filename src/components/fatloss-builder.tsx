"use client";
import { useMemo, useState } from "react";
import type { FatLossEntry } from "@/data/fatloss";

export function FatLossBuilder({ entries, lang }: { entries: FatLossEntry[]; lang: "ar" | "en" }) {
  const [slug, setSlug] = useState(entries[entries.length - 1]?.slug ?? entries[0].slug);
  const [levelKey, setLevelKey] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [minutes, setMinutes] = useState(16);
  const entry = entries.find((e) => e.slug === slug) ?? entries[0];
  const level = entry.levels.find((l) => l.key === levelKey) ?? entry.levels[0];

  const plan = useMemo(() => {
    const warm = Math.min(5, Math.max(3, Math.round(minutes * 0.2)));
    const cool = Math.min(5, Math.max(2, Math.round(minutes * 0.15)));
    const workSeconds = Math.max(0, (minutes - warm - cool) * 60);
    const cycle = level.workSec + level.restSec;
    const rounds = cycle > 0 ? Math.floor(workSeconds / cycle) : 1;
    const actualWork = rounds * level.workSec;
    const actualRest = rounds * level.restSec;
    return { warm, cool, rounds, actualWork, actualRest, workSeconds };
  }, [minutes, level]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="card mt-6 p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold">{lang === "ar" ? "اضبط الجلسة" : "Build your session"}</h2>
      <p className="mt-1 text-xs leading-6 text-[#9aa3af]">
        {lang === "ar"
          ? "اختار النشاط والمستوى والمدة، والمنصة تحسب الجولات وفترات الراحة."
          : "Pick the activity, level and duration; the platform works out the rounds and rest intervals."}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label mb-1.5 block">{lang === "ar" ? "النشاط" : "Activity"}</label>
          <select value={slug} onChange={(e) => setSlug(e.target.value)} className="input text-sm">
            {entries.map((e) => (
              <option key={e.slug} value={e.slug}>{lang === "ar" ? e.nameAr : e.nameEn}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label mb-1.5 block">{lang === "ar" ? "المستوى" : "Level"}</label>
          <div className="flex gap-2">
            {(["beginner", "intermediate", "advanced"] as const).map((k) => (
              <button key={k} onClick={() => setLevelKey(k)} className={`chip ${levelKey === k ? "chip-active" : ""}`}>
                {lang === "ar" ? (k === "beginner" ? "مبتدئ" : k === "intermediate" ? "متوسط" : "متقدم") : k}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label mb-1.5 block">
            {lang === "ar" ? "المدة" : "Duration"}: <span className="text-[#39d98a]">{minutes} {lang === "ar" ? "دقيقة" : "min"}</span>
          </label>
          <input type="range" min={10} max={45} step={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="w-full accent-[#39d98a]" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat v={`${plan.rounds}`} l={lang === "ar" ? "جولات" : "rounds"} accent />
        <Stat v={fmt(level.workSec)} l={lang === "ar" ? "شغل" : "work"} />
        <Stat v={fmt(level.restSec)} l={lang === "ar" ? "راحة" : "rest"} />
        <Stat v={`${plan.warm + plan.cool}`} l={lang === "ar" ? "سخونية وتهدئة (دقيقة)" : "warm-up + cool-down (min)"} />
      </div>

      <div className="mt-4 rounded-xl border border-[#2c3038] bg-[#15171b] p-4 text-sm leading-8 text-[#c7ccd4]">
        {lang === "ar" ? (
          <>
            ابدأ بـ <b className="text-white">{plan.warm} دقايق</b> تسخين، بعدها <b className="text-[#39d98a]">{plan.rounds} جولة</b> ×
            <b className="text-white"> {level.workSec} ثانية شغل</b> + <b className="text-white">{level.restSec} ثانية راحة</b>،
            وانهِ بـ <b className="text-white">{plan.cool} دقايق</b> تهدئة. إجمالي وقت العمل {Math.round(plan.actualWork / 60)} دقيقة.
          </>
        ) : (
          <>
            Start with <b className="text-white">{plan.warm} min</b> warm-up, then <b className="text-[#39d98a]">{plan.rounds} rounds</b> of
            <b className="text-white"> {level.workSec}s work</b> + <b className="text-white">{level.restSec}s rest</b>, and finish with
            <b className="text-white"> {plan.cool} min</b> cool-down. Total work time {Math.round(plan.actualWork / 60)} min.
          </>
        )}
        <div className="mt-2 text-xs text-[#9aa3af]">{lang === "ar" ? level.noteAr : level.noteEn}</div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <h3 className="label mb-2">{lang === "ar" ? "طريقة الأداء" : "How to perform"}</h3>
          <ul className="space-y-1.5 text-xs leading-6 text-[#c7ccd4]">
            {(lang === "ar" ? entry.stepsAr : entry.stepsEn).map((s, i) => (
              <li key={i} className="flex gap-2"><span className="text-[#39d98a]">{i + 1}.</span>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="label mb-2">{lang === "ar" ? "فترات الراحة" : "Rest intervals"}</h3>
          <p className="text-xs leading-6 text-[#c7ccd4]">{lang === "ar" ? entry.restAr : entry.restEn}</p>
          <h3 className="label mb-2 mt-3">{lang === "ar" ? "السلامة" : "Safety"}</h3>
          <ul className="space-y-1.5 text-xs leading-6 text-[#c7ccd4]">
            {(lang === "ar" ? entry.safetyAr : entry.safetyEn).map((s, i) => (
              <li key={i} className="flex gap-2"><span className="text-[#ff9f43]">•</span>{s}</li>
            ))}
          </ul>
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
