import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ProgramCard, Empty, Breadcrumb } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "الجداول التدريبية" };

export default async function ProgramsPage() {
  const lang = await getLang();
  const programs = await prisma.program.findMany({ where: { published: true }, include: { days: { include: { items: true } } } });
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.nav.programs[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.nav.programs[lang]}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        {lang === "ar" ? "كل جدول فيه أيام التدريب والتمارين والراحة وأيام الراحة الكاملة." : "Each program lists training days, exercises, rest and full rest days."}
      </p>
      {programs.length === 0 ? <div className="mt-8"><Empty text={t.misc.emptyList[lang]} /></div> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p: any) => <ProgramCard key={p.id} p={p} lang={lang} />)}
        </div>
      )}
    </div>
  );
}
