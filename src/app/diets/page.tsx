import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { DietCard, Empty, Breadcrumb } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "الأنظمة الغذائية" };

export default async function DietsPage() {
  const lang = await getLang();
  const diets = await prisma.dietPlan.findMany({ where: { published: true }, include: { meals: true } });
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.nav.diets[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.nav.diets[lang]}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">{t.diet.note[lang]}</p>
      {diets.length === 0 ? <div className="mt-8"><Empty text={t.misc.emptyList[lang]} /></div> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {diets.map((d: any) => <DietCard key={d.id} d={d} lang={lang} />)}
        </div>
      )}
    </div>
  );
}
