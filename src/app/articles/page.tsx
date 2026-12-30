import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ArticleCard, Empty, Breadcrumb } from "@/components/site";
export const dynamic = "force-dynamic";
export const metadata = { title: "نصائح ومقالات" };
export default async function ArticlesPage() {
  const lang = await getLang();
  const arts = await prisma.article.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.nav.articles[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.nav.articles[lang]}</h1>
      {arts.length === 0 ? <div className="mt-8"><Empty text={t.misc.emptyList[lang]} /></div> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{arts.map((a: any) => <ArticleCard key={a.id} a={a} lang={lang} />)}</div>
      )}
    </div>
  );
}
