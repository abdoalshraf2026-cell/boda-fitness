import { notFound } from "next/navigation";
import { getLang } from "@/lib/i18n";
import { PAGES } from "@/data/pages";
import { CREDITS } from "@/data/credits";
import { Breadcrumb } from "@/components/site";
import { ContactForm } from "./contact-form";

export const dynamic = "force-dynamic";

export default async function StaticPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  if (slug === "sources") {
    return (
      <div className="container-x max-w-3xl py-10">
        <Breadcrumb items={[{ href: "/", label: lang === "ar" ? "الرئيسية" : "Home" }, { label: lang === "ar" ? "المصادر والمراجع" : "Sources" }]} />
        <h1 className="font-display text-3xl font-extrabold">{lang === "ar" ? "المصادر والمراجع العلمية" : "Sources & references"}</h1>
        <div className="prose-ar mt-6 text-[15px]">
          <p>
            {lang === "ar"
              ? "محتوى المنصة مبني على مراجع عامة معروفة في التدريب والتغذية: إرشادات منظمة الصحة العالمية للنشاط البدني، ومبادئ التغذية المتوازنة، ومعادلة Mifflin-St Jeor لتقدير معدل الأيض. الأرقام في الحاسبة تقديرية."
              : "Content is built on widely used public references in training and nutrition: WHO physical-activity guidance, balanced-nutrition principles, and the Mifflin-St Jeor equation for estimating metabolic rate. Calculator figures are estimates."}
          </p>
          <h2>{lang === "ar" ? "صور التمارين" : "Exercise imagery"}</h2>
          <p>
            {lang === "ar"
              ? "معظم صور التمارين في المنصة رسومات توضيحية من تصميم المنصة (وضعيتان لكل حركة). أي صورة فوتوغرافية مستخدمة هي برخصة حرة ومصدرها ويكيميديا كومنز، والكريدت تحت."
              : "Most exercise imagery is original illustration made for the platform (two keyframes per movement). Any photograph used is free-licensed from Wikimedia Commons, credited below."}
          </p>
          <ul>
            {CREDITS.map((c) => (
              <li key={c.key}>
                {c.title} — {c.license} — {c.artist || "Wikimedia Commons"}{" "}
                <a href={c.page} target="_blank" rel="noopener noreferrer" className="text-[#39d98a]">source</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  const page = PAGES.find((p) => p.slug === slug);
  if (!page) notFound();
  const body = lang === "ar" ? page.bodyAr : page.bodyEn;
  return (
    <div className="container-x max-w-3xl py-10">
      <Breadcrumb items={[{ href: "/", label: lang === "ar" ? "الرئيسية" : "Home" }, { label: lang === "ar" ? page.titleAr : page.titleEn }]} />
      <h1 className="font-display text-3xl font-extrabold">{lang === "ar" ? page.titleAr : page.titleEn}</h1>
      <div className="prose-ar mt-6 text-[15px]">
        {body.split("\n").filter(Boolean).map((para, i) => {
          if (para.startsWith("## ")) return <h2 key={i}>{para.replace("## ", "")}</h2>;
          if (para.startsWith("- ")) return <ul key={i}><li>{para.replace("- ", "")}</li></ul>;
          return <p key={i}>{para}</p>;
        })}
      </div>
      {slug === "contact" && <ContactForm />}
    </div>
  );
}
