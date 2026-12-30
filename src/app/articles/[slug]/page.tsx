import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site";
export const dynamic = "force-dynamic";
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const a = await prisma.article.findUnique({ where: { slug } });
  if (!a || !a.published) notFound();
  await prisma.article.update({ where: { id: a.id }, data: { views: { increment: 1 } } }).catch(() => {});
  const body = lang === "ar" ? a.bodyAr : a.bodyEn;
  return (
    <article className="container-x max-w-3xl py-10">
      <Breadcrumb items={[{ href: "/", label: lang === "ar" ? "الرئيسية" : "Home" }, { href: "/articles", label: lang === "ar" ? "مقالات" : "Articles" }, { label: lang === "ar" ? a.titleAr : a.titleEn }]} />
      <span className="label">{a.category}</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold leading-snug sm:text-4xl">{lang === "ar" ? a.titleAr : a.titleEn}</h1>
      <p className="mt-3 text-sm leading-7 text-[#9aa3af]">{lang === "ar" ? a.excerptAr : a.excerptEn}</p>
      <div className="prose-ar mt-8 text-[15px]">
        {body.split("\n").filter(Boolean).map((para, i) => {
          if (para.startsWith("## ")) return <h2 key={i}>{para.replace("## ", "")}</h2>;
          if (para.startsWith("- ")) return <ul key={i}><li>{para.replace("- ", "")}</li></ul>;
          return <p key={i}>{para}</p>;
        })}
      </div>
    </article>
  );
}
