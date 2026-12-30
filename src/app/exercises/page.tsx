import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ExerciseCard, Empty, Breadcrumb } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "مكتبة التمارين" };

const GROUPS = [
  { key: "chest", ar: "الصدر", en: "Chest" },
  { key: "back", ar: "الظهر", en: "Back" },
  { key: "shoulders", ar: "الأكتاف", en: "Shoulders" },
  { key: "arms", ar: "الذراع", en: "Arms" },
  { key: "legs", ar: "الأرجل", en: "Legs" },
  { key: "abs", ar: "البطن", en: "Abs" },
  { key: "cardio", ar: "الكارديو", en: "Cardio" },
  { key: "mobility", ar: "الحركة والمرونة", en: "Mobility" },
];
const LEVELS = [
  { key: "beginner", ar: "مبتدئ", en: "Beginner" },
  { key: "intermediate", ar: "متوسط", en: "Intermediate" },
  { key: "advanced", ar: "متقدم", en: "Advanced" },
];
const PLACES = [
  { key: "home", ar: "المنزل", en: "Home" },
  { key: "gym", ar: "الجيم", en: "Gym" },
];

export default async function ExercisesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const lang = await getLang();
  const where: any = { published: true };
  if (sp.group) where.group = sp.group;
  if (sp.level) where.level = sp.level;
  if (sp.place) where.place = { in: [sp.place, "both"] };
  if (sp.q) {
    where.OR = [
      { nameAr: { contains: sp.q, mode: "insensitive" } },
      { nameEn: { contains: sp.q, mode: "insensitive" } },
      { musclesAr: { has: sp.q } },
      { musclesEn: { has: sp.q } },
    ];
  }
  const exercises = await prisma.exercise.findMany({ where, orderBy: [{ featured: "desc" }, { views: "desc" }] });
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/exercises?${s}` : "/exercises";
  };

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.ex.library[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.ex.library[lang]}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">{t.ex.librarySub[lang]}</p>

      <form action="/exercises" className="mt-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder={t.nav.searchPlaceholder[lang]} className="input max-w-md flex-1" />
        <button className="btn-primary">{t.nav.search[lang]}</button>
      </form>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        <Link href={qs({ group: undefined })} className={`chip whitespace-nowrap ${!sp.group ? "chip-active" : ""}`}>{lang === "ar" ? "الكل" : "All"}</Link>
        {GROUPS.map((g) => (
          <Link key={g.key} href={qs({ group: g.key })} className={`chip whitespace-nowrap ${sp.group === g.key ? "chip-active" : ""}`}>
            {lang === "ar" ? g.ar : g.en}
          </Link>
        ))}
      </div>
      <div className="no-scrollbar mt-2 flex flex-wrap gap-2 pb-1">
        {LEVELS.map((l) => (
          <Link key={l.key} href={qs({ level: sp.level === l.key ? undefined : l.key })} className={`chip ${sp.level === l.key ? "chip-active" : ""}`}>
            {lang === "ar" ? l.ar : l.en}
          </Link>
        ))}
        {PLACES.map((p) => (
          <Link key={p.key} href={qs({ place: sp.place === p.key ? undefined : p.key })} className={`chip ${sp.place === p.key ? "chip-active" : ""}`}>
            {lang === "ar" ? p.ar : p.en}
          </Link>
        ))}
      </div>

      <div className="mt-6 text-xs text-[#6b7280]">{exercises.length} {t.misc.results[lang]}</div>
      {exercises.length === 0 ? (
        <div className="mt-4"><Empty text={t.misc.emptyList[lang]} /></div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((e: any) => (
            <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />
          ))}
        </div>
      )}
    </div>
  );
}
