import Link from "next/link";
import fs from "fs";
import path from "path";
import { getLang, t } from "@/lib/i18n";
import { FATLOSS } from "@/data/fatloss";
import { Breadcrumb } from "@/components/site";
import { FatLossBuilder } from "@/components/fatloss-builder";

export const dynamic = "force-dynamic";
export const metadata = { title: "قسم التخسيس واللياقة" };

const CATS: Record<string, { ar: string; en: string }> = {
  walking: { ar: "المشي", en: "Walking" },
  cardio: { ar: "كارديو", en: "Cardio" },
  cycling: { ar: "دراجة", en: "Cycling" },
  swimming: { ar: "سباحة", en: "Swimming" },
  resistance: { ar: "مقاومة", en: "Resistance" },
  home: { ar: "منزلي", en: "Home" },
  mobility: { ar: "حركة ومرونة", en: "Mobility" },
  hiit: { ar: "HIIT", en: "HIIT" },
};

function img(slug: string, sex: "male" | "female") {
  const p = `/img/fatloss/${slug}-${sex}.jpg`;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", p)) ? p : null;
  } catch {
    return null;
  }
}

export default async function FatLossPage() {
  const lang = await getLang();
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: lang === "ar" ? "التخسيس واللياقة" : "Fat loss & fitness" }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? "قسم التخسيس واللياقة" : "Fat loss & fitness"}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        {lang === "ar"
          ? "أنشطة تحسّن اللياقة وصحة القلب والتنفس: مشي، كارديو، دراجة، سباحة، مقاومة، تمارين منزلية بدون أدوات، حركة ومرونة، وHIIT بمستويات مختلفة."
          : "Activities that improve fitness, heart and lung health: walking, cardio, cycling, swimming, resistance, no-equipment home work, mobility and HIIT at different levels."}
      </p>
      <div className="card mt-4 border-[#ff9f43]/30 bg-[#ff9f43]/5 p-4 text-xs leading-6 text-[#e7c9a4]">
        {lang === "ar"
          ? "بصراحة: مفيش وعود بنتائج سريعة، ومفيش تخسيس موضعي لمنطقة معينة. الدهون بتقل بالالتزام على المدى الطويل مع تغذية مناسبة، وأي خطة مرتبطة بتغيير الوزن أو حالة طبية تحتاج مختص تغذية."
          : "Straight answer: no fast-result promises and no spot reduction. Fat loss comes from consistency over time with suitable nutrition, and any weight-change plan or medical condition needs a dietitian."}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FATLOSS.map((e) => {
          const m = img(e.slug, "male");
          const f = img(e.slug, "female");
          return (
            <div key={e.slug} className="card overflow-hidden">
              <div className="grid grid-cols-2 gap-px bg-[#2c3038]">
                {[m, f].map((src, i) => (
                  <div key={i} className="relative aspect-[4/3] bg-[#15171b]">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt={lang === "ar" ? e.nameAr : e.nameEn} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-[#6b7280]">{lang === "ar" ? "صورة قريبًا" : "image soon"}</div>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="label">{CATS[e.category]?.[lang] ?? e.category}</span>
                  <span className="rounded-full bg-[#39d98a]/10 px-2 py-0.5 text-[10px] font-bold text-[#39d98a]">{e.minutes} {lang === "ar" ? "دقيقة" : "min"}</span>
                </div>
                <h2 className="mt-2 font-display text-base font-bold">{lang === "ar" ? e.nameAr : e.nameEn}</h2>
                <p className="mt-1 text-[11px] text-[#9aa3af]">{lang === "ar" ? e.equipmentAr : e.equipmentEn}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {e.levels.map((l) => (
                    <span key={l.key} className="chip text-[10px]">
                      {lang === "ar" ? (l.key === "beginner" ? "مبتدئ" : l.key === "intermediate" ? "متوسط" : "متقدم") : l.key} · {l.workSec}/{l.restSec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <FatLossBuilder entries={FATLOSS} lang={lang} />

      <p className="mt-6 text-xs leading-6 text-[#6b7280]">
        {lang === "ar"
          ? "المحتوى تعليمي. راجع صفحة إخلاء المسؤولية الطبية، ولو عندك حالة قلب أو ضغط أو إصابة أو حمل، راجع طبيب قبل البدء."
          : "Educational content. See the medical disclaimer; with a heart condition, blood pressure, injury or pregnancy, see a doctor before starting."}{" "}
        <Link href="/disclaimer" className="text-[#39d98a]">{t.misc.disclaimerTitle[lang]}</Link>
      </p>
    </div>
  );
}
