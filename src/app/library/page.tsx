import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";

import { Breadcrumb, Empty, ExercisePlaceholder } from "@/components/site";
import { FATLOSS } from "@/data/fatloss";

export const dynamic = "force-dynamic";
export const metadata = { title: "مكتبة الصور" };

const SECTIONS: { key: string; ar: string; en: string }[] = [
  { key: "chest", ar: "الصدر", en: "Chest" },
  { key: "back", ar: "الظهر", en: "Back" },
  { key: "shoulders", ar: "الأكتاف", en: "Shoulders" },
  { key: "arms", ar: "الذراع", en: "Arms" },
  { key: "legs", ar: "الأرجل", en: "Legs" },
  { key: "abs", ar: "البطن", en: "Abs" },
  { key: "cardio", ar: "الكارديو", en: "Cardio" },
  { key: "fullbody", ar: "جسم كامل", en: "Full body" },
];

export default async function LibraryPage() {
  const lang = await getLang();
  const exercises = await prisma.exercise.findMany({
    where: { published: true },
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: [{ group: "asc" }, { nameEn: "asc" }],
  });
  const withImages = exercises.filter((e: any) => e.images.length > 0 || e.imageUrl);
  const totalImages = exercises.reduce((a: number, e: any) => a + e.images.length + (e.imageUrl ? 1 : 0), 0);

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: lang === "ar" ? "مكتبة الصور" : "Image library" }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? "مكتبة الصور" : "Image library"}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        {lang === "ar"
          ? `صور كل تمرين مجمّعة حسب القسم: وضعية البداية، وضعية النهاية، وصورة تشريحية للعضلات المستهدفة. الإجمالي ${totalImages} صورة.`
          : `Every exercise's images grouped by section: start position, end position and an anatomical muscle illustration. ${totalImages} images in total.`}
      </p>

      {SECTIONS.map((sec) => {
        const items = exercises.filter((e: any) => e.group === sec.key && (e.images.length > 0 || e.imageUrl));
        if (items.length === 0) return null;
        return (
          <section key={sec.key} className="mt-10">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="font-display text-xl font-bold">{lang === "ar" ? sec.ar : sec.en}</h2>
              <span className="chip">{items.length}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((e: any) => (
                <Link key={e.id} href={`/exercises/${e.slug}`} className="card card-hover overflow-hidden">
                  <div className="grid grid-cols-3 gap-px bg-[#2c3038]">
                    {(() => {
                      const start = e.images.find((im: any) => im.kind === "start");
                      const end = e.images.find((im: any) => im.kind === "end");
                      const anatomy = e.images.find((im: any) => im.kind === "anatomy");
                      const picks = [start, end, anatomy].filter(Boolean);
                      return (picks.length ? picks : e.imageUrl ? [{ url: e.imageUrl, kind: "photo" }] : []);
                    })().map((img: any, i: number) => (
                      <div key={i} className="relative aspect-square bg-[#15171b]">
                        {img.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img.url} alt={lang === "ar" ? e.nameAr : e.nameEn} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <ExercisePlaceholder name={lang === "ar" ? e.nameAr : e.nameEn} group={e.group} />
                        )}
                        <span className="absolute bottom-1 start-1 rounded bg-[#101114]/80 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#39d98a]">
                          {img.kind}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold">{lang === "ar" ? e.nameAr : e.nameEn}</div>
                    <div className="mt-0.5 text-[11px] text-[#9aa3af]">{lang === "ar" ? e.nameEn : e.nameAr}</div>
                    {(() => {
                      const poster = e.images.find((im: any) => im.kind === "poster");
                      return poster ? (
                        <a href={poster.url} target="_blank" rel="noopener noreferrer" onClick={(ev) => ev.stopPropagation()} className="mt-2 inline-block text-[11px] font-semibold text-[#39d98a]">
                          {lang === "ar" ? "بوستر التمرين" : "Poster"} ↗
                        </a>
                      ) : null;
                    })()}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {withImages.length === 0 && <div className="mt-8"><Empty text={t.misc.emptyList[lang]} /></div>}

      <section className="mt-12">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="font-display text-xl font-bold">{lang === "ar" ? "التخسيس واللياقة" : "Fat loss & fitness"}</h2>
          <Link href="/fat-loss" className="text-xs font-semibold text-[#39d98a]">{lang === "ar" ? "افتح القسم" : "Open section"} →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FATLOSS.map((fl) => (
            <Link key={fl.slug} href="/fat-loss" className="card card-hover overflow-hidden">
              <div className="grid grid-cols-2 gap-px bg-[#2c3038]">
                {["male","female"].map((sex) => (
                  <div key={sex} className="aspect-[4/3] bg-[#15171b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/fatloss/${fl.slug}-${sex}.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
              <div className="p-3">
                <div className="text-[12px] font-semibold">{lang === "ar" ? fl.nameAr : fl.nameEn}</div>
                <div className="mt-0.5 text-[10px] text-[#9aa3af]">{fl.minutes} {lang === "ar" ? "دقيقة" : "min"}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
