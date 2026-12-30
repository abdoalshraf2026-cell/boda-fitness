import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { Breadcrumb } from "@/components/site";
import { FavoriteButton } from "@/components/client";

export const dynamic = "force-dynamic";

const SLOT = { breakfast: t.diet.breakfast, lunch: t.diet.lunch, dinner: t.diet.dinner, snack: t.diet.snack } as const;

export default async function DietPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const user = await getCurrentUser();
  const d = await prisma.dietPlan.findUnique({ where: { slug }, include: { meals: { orderBy: { order: "asc" } } } });
  if (!d || !d.published) notFound();
  const fav = user ? await prisma.favorite.findFirst({ where: { userId: user.id, kind: "diet", itemId: d.id } }) : null;
  const L = (ar: string[], en: string[]) => (lang === "ar" ? ar : en);
  const totals = d.meals.reduce(
    (a: any, m: any) => ({
      kcal: a.kcal + (m.kcal || 0),
      protein: a.protein + (m.proteinG || 0),
      carbs: a.carbs + (m.carbsG || 0),
      fats: a.fats + (m.fatsG || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fats: 0 }
  );
  const list = (title: string, ar: string[], en: string[]) => (
    <div className="card p-5">
      <h3 className="label mb-3">{title}</h3>
      <div className="flex flex-wrap gap-1.5">
        {L(ar, en).map((x, i) => <span key={i} className="chip">{x}</span>)}
      </div>
    </div>
  );

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { href: "/diets", label: t.nav.diets[lang] }, { label: lang === "ar" ? d.nameAr : d.nameEn }]} />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? d.nameAr : d.nameEn}</h1>
          <p className="mt-2 text-sm font-semibold text-[#39d98a]">{lang === "ar" ? d.goalAr : d.goalEn}</p>
          <p className="mt-4 text-sm leading-8 text-[#c7ccd4]">{lang === "ar" ? d.descriptionAr : d.descriptionEn}</p>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { v: `${totals.kcal}`, l: lang === "ar" ? "سعرة/يوم" : "kcal/day", a: true },
              { v: `${totals.protein} g`, l: lang === "ar" ? "بروتين" : "protein" },
              { v: `${totals.carbs} g`, l: lang === "ar" ? "كارب" : "carbs" },
              { v: `${totals.fats} g`, l: lang === "ar" ? "دهون" : "fats" },
            ].map((x, i) => (
              <div key={i} className="rounded-xl border border-[#2c3038] bg-[#15171b] p-3">
                <div className={`font-display text-base font-extrabold ${x.a ? "text-[#39d98a]" : ""}`}>{x.v}</div>
                <div className="text-[10px] uppercase tracking-wider text-[#9aa3af]">{x.l}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <FavoriteButton kind="diet" itemId={d.id} initial={!!fav} labels={{ save: t.cta.save[lang], saved: t.cta.saved[lang] }} loggedIn={!!user} />
          </div>

          <h2 className="mt-8 font-display text-xl font-bold">{t.diet.meals[lang]}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {d.meals.map((m: any) => (
              <div key={m.id} className="card overflow-hidden">
                {m.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.imageUrl} alt={lang === "ar" ? m.nameAr : m.nameEn} className="aspect-[16/9] w-full object-cover" loading="lazy" />
                )}
                <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#ff9f43]/15 px-2.5 py-1 text-[10px] font-bold text-[#ff9f43]">{(SLOT as any)[m.slot]?.[lang] ?? m.slot}</span>
                  {m.kcal ? <span className="text-[10px] text-[#6b7280]">{m.kcal} {t.diet.kcal[lang]}</span> : null}
                </div>
                <h3 className="mt-2 font-display text-sm font-bold">{lang === "ar" ? m.nameAr : m.nameEn}</h3>
                <ul className="mt-2 space-y-1 text-xs leading-6 text-[#9aa3af]">
                  {L(m.itemsAr, m.itemsEn).map((x: string, i: number) => <li key={i}>• {x}</li>)}
                </ul>
                {(m.proteinG || m.carbsG || m.fatsG) && (
                  <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-[#c7ccd4]">
                    <span className="rounded-full bg-[#39d98a]/10 px-2 py-0.5 text-[#39d98a]">P {m.proteinG ?? 0}g</span>
                    <span className="rounded-full bg-[#202329] px-2 py-0.5">C {m.carbsG ?? 0}g</span>
                    <span className="rounded-full bg-[#202329] px-2 py-0.5">F {m.fatsG ?? 0}g</span>
                  </div>
                )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {list(t.diet.protein[lang], d.proteinAr, d.proteinEn)}
            {list(t.diet.carbs[lang], d.carbsAr, d.carbsEn)}
            {list(t.diet.fats[lang], d.fatsAr, d.fatsEn)}
            {list(t.diet.produce[lang], d.produceAr, d.produceEn)}
            {list(t.diet.swaps[lang], d.swapsAr, d.swapsEn)}
            {list(t.diet.hydration[lang], d.hydrationAr, d.hydrationEn)}
          </div>
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="label mb-2">{t.diet.goal[lang]}</h3>
            <p className="text-sm leading-7 text-[#c7ccd4]">{lang === "ar" ? d.goalAr : d.goalEn}</p>
          </div>
          <div className="card p-5">
            <h3 className="label mb-2">{lang === "ar" ? "تقدير" : "Estimate"}</h3>
            <p className="text-xs leading-6 text-[#9aa3af]">
              {lang === "ar"
                ? "السعرات والماكروز تقديرات محسوبة من مكونات الوجبات، وبتختلف حسب ماركة المنتج وحجم الحصة الفعلي."
                : "Calories and macros are estimates calculated from the meal ingredients and vary with brand and actual portion size."}
            </p>
            <p className="mt-2 text-xs leading-6 text-[#9aa3af]">{t.diet.note[lang]}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
