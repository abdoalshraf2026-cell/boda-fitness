import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ExerciseCard, DietCard, ArticleCard, Breadcrumb } from "@/components/site";
import { FATLOSS } from "@/data/fatloss";
export const dynamic = "force-dynamic";
export const metadata = { title: "بحث" };
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const lang = await getLang();
  const term = (q || "").trim();
  const exercises = term
    ? await prisma.exercise.findMany({
        where: {
          published: true,
          OR: [
            { nameAr: { contains: term, mode: "insensitive" } },
            { nameEn: { contains: term, mode: "insensitive" } },
            { musclesAr: { has: term } },
            { musclesEn: { has: term } },
            { group: { contains: term, mode: "insensitive" } },
            { level: { contains: term, mode: "insensitive" } },
          ],
        },
        take: 12,
      })
    : [];
  const diets = term
    ? await prisma.dietPlan.findMany({ where: { published: true, OR: [{ nameAr: { contains: term, mode: "insensitive" } }, { nameEn: { contains: term, mode: "insensitive" } }, { descriptionAr: { contains: term, mode: "insensitive" } }] }, include: { meals: true }, take: 6 })
    : [];
  const articles = term
    ? await prisma.article.findMany({ where: { published: true, OR: [{ titleAr: { contains: term, mode: "insensitive" } }, { titleEn: { contains: term, mode: "insensitive" } }, { bodyAr: { contains: term, mode: "insensitive" } }] }, take: 6 })
    : [];
  const fatloss = term
    ? FATLOSS.filter((e) =>
        [e.nameAr, e.nameEn, e.category].some((v) => v.toLowerCase().includes(term.toLowerCase()))
      )
    : [];
  const total = exercises.length + diets.length + articles.length + fatloss.length;
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.nav.search[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold">{t.nav.search[lang]}</h1>
      <form action="/search" className="mt-5 flex gap-2">
        <input name="q" defaultValue={term} placeholder={t.nav.searchPlaceholder[lang]} className="input max-w-xl" />
        <button className="btn-primary">{t.nav.search[lang]}</button>
      </form>
      {term && <p className="mt-4 text-xs text-[#6b7280]">{total} {t.misc.results[lang]} — “{term}”</p>}
      {exercises.length > 0 && (
        <section className="mt-8">
          <h2 className="section-title mb-4">{t.nav.exercises[lang]}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{exercises.map((e: any) => <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />)}</div>
        </section>
      )}
      {diets.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-4">{t.nav.diets[lang]}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{diets.map((d: any) => <DietCard key={d.id} d={d} lang={lang} />)}</div>
        </section>
      )}
      {fatloss.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-4">{lang === "ar" ? "التخسيس واللياقة" : "Fat loss & fitness"}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fatloss.map((e) => (
              <Link key={e.slug} href="/fat-loss" className="card card-hover p-4">
                <div className="label">{e.category}</div>
                <div className="mt-1 font-display text-sm font-bold">{lang === "ar" ? e.nameAr : e.nameEn}</div>
                <div className="mt-1 text-[11px] text-[#9aa3af]">{e.minutes} {lang === "ar" ? "دقيقة" : "min"}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {articles.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-4">{t.nav.articles[lang]}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{articles.map((a: any) => <ArticleCard key={a.id} a={a} lang={lang} />)}</div>
        </section>
      )}
      {term && total === 0 && <div className="card mt-8 p-8 text-sm text-[#9aa3af]">{t.misc.emptyList[lang]}</div>}
    </div>
  );
}
