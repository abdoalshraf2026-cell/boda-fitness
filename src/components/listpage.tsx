import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ExerciseCard, Breadcrumb, Empty } from "@/components/site";

export async function ExerciseListPage({
  titleAr,
  titleEn,
  subAr,
  subEn,
  where,
}: {
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  where: any;
}) {
  const lang = await getLang();
  const items = await prisma.exercise.findMany({ where: { published: true, ...where }, orderBy: [{ featured: "desc" }, { views: "desc" }] });
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: lang === "ar" ? titleAr : titleEn }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? titleAr : titleEn}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">{lang === "ar" ? subAr : subEn}</p>
      {items.length === 0 ? <div className="mt-8"><Empty text={t.misc.emptyList[lang]} /></div> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((e: any) => <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />)}
        </div>
      )}
    </div>
  );
}
