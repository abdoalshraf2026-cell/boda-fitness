import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { ExerciseCard, DietCard, ArticleCard, SectionHead, Breadcrumb } from "@/components/site";
export const dynamic = "force-dynamic";
export const metadata = { title: "قسم البنات" };
export default async function Page() {
  const lang = await getLang();
  const [ex, diets, arts] = await Promise.all([
    prisma.exercise.findMany({ where: { published: true, group: { in: ["legs", "abs", "mobility", "fullbody", "cardio"] } }, take: 6 }),
    prisma.dietPlan.findMany({ where: { published: true, audience: { in: ["all", "women"] } }, include: { meals: true }, take: 3 }),
    prisma.article.findMany({ where: { published: true, category: { in: ["nutrition", "health", "recovery"] } }, take: 3 }),
  ]);
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: lang === "ar" ? "الرئيسية" : "Home" }, { label: lang === "ar" ? "قسم البنات" : "Women" }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? "قسم البنات" : "Women"}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        {lang === "ar"
          ? "قوة ومقاومة، جسم كامل، مرونة، تمارين منزلية، وصفات، وتغذية وترطيب — مع معلومات عن التغذية في المراحل المختلفة. وكل الأقسام متاحة للجميع."
          : "Strength, full body, mobility, home sessions, recipes, nutrition and hydration, including nutrition across life stages. All sections stay open to everyone."}
      </p>
      <div className="mt-8"><SectionHead title={lang === "ar" ? "تمارين مقترحة" : "Suggested training"} href="/exercises" lang={lang} /></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ex.map((e: any) => <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />)}</div>
      <div className="mt-12"><SectionHead title={lang === "ar" ? "أنظمة غذائية" : "Nutrition"} href="/diets" lang={lang} /></div>
      <div className="grid gap-4 sm:grid-cols-3">{diets.map((d: any) => <DietCard key={d.id} d={d} lang={lang} />)}</div>
      <div className="mt-12"><SectionHead title={lang === "ar" ? "نصائح" : "Tips"} href="/articles" lang={lang} /></div>
      <div className="grid gap-4 sm:grid-cols-3">{arts.map((a: any) => <ArticleCard key={a.id} a={a} lang={lang} />)}</div>
    </div>
  );
}
