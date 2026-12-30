import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";

import { Breadcrumb, ExercisePlaceholder } from "@/components/site";
import { FavoriteButton } from "@/components/client";

export const dynamic = "force-dynamic";

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const user = await getCurrentUser();
  const e = await prisma.exercise.findUnique({ where: { slug }, include: { images: { orderBy: { order: "asc" } } } });
  if (!e || !e.published) notFound();
  await prisma.exercise.update({ where: { id: e.id }, data: { views: { increment: 1 } } }).catch(() => {});
  const fav = user ? await prisma.favorite.findFirst({ where: { userId: user.id, kind: "exercise", itemId: e.id } }) : null;

  const A = (ar: string[], en: string[]) => (lang === "ar" ? ar : en);
  const block = (title: string, items: string[], accent = false) =>
    items.length ? (
      <div className="card p-5">
        <h2 className={`mb-3 font-display text-base font-bold ${accent ? "text-[#39d98a]" : ""}`}>{title}</h2>
        <ul className="space-y-2.5">
          {items.map((s, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-7 text-[#c7ccd4]">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#39d98a]" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { href: "/exercises", label: t.ex.library[lang] }, { label: lang === "ar" ? e.nameAr : e.nameEn }]} />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-active">{e.group}</span>
            <span className="chip">{e.level}</span>
            <span className="chip">{e.place === "home" ? t.ex.home[lang] : e.place === "gym" ? t.ex.gymPlace[lang] : t.ex.both[lang]}</span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? e.nameAr : e.nameEn}</h1>
          <p className="mt-1 text-sm text-[#9aa3af]">{lang === "ar" ? e.nameEn : e.nameAr}</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c7ccd4]">{lang === "ar" ? e.summaryAr : e.summaryEn}</p>

          <div className="card mt-6 overflow-hidden">
            {(() => {
              const gallery = (e.images || []).map((im: any) => ({ url: im.url, kind: im.kind, alt: (lang === "ar" ? im.altAr : im.altEn) || (lang === "ar" ? e.nameAr : e.nameEn) }));
              const list = gallery.length ? gallery : e.imageUrl ? [{ url: e.imageUrl, kind: "photo", alt: lang === "ar" ? e.nameAr : e.nameEn }] : [];
              if (list.length === 0) {
                return (
                  <div className="relative aspect-[16/9] w-full bg-[#15171b]">
                    <div className="flex h-full items-center justify-center"><ExercisePlaceholder name={lang === "ar" ? e.nameAr : e.nameEn} group={e.group} /></div>
                  </div>
                );
              }
              return (
                <div>
                  <div className="relative aspect-[3/2] w-full bg-[#15171b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={list[0].url} alt={list[0].alt} className="h-full w-full object-cover" />
                    <span className="absolute start-3 top-3 rounded-full bg-[#101114]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#39d98a]">
                      {list[0].kind === "start" ? (lang === "ar" ? "وضعية البداية" : "Start position") : list[0].kind === "end" ? (lang === "ar" ? "وضعية النهاية" : "End position") : list[0].kind === "anatomy" ? (lang === "ar" ? "العضلات المستهدفة" : "Target muscles") : list[0].kind}
                    </span>
                  </div>
                  {list.length > 1 && (
                    <div className="space-y-4 p-3">
                      {(["male", "female"] as const).map((ath) => {
                        const set = (e.images || []).filter((im: any) => im.athlete === ath && (im.kind === "start" || im.kind === "end" || im.kind === "anatomy"));
                        if (!set.length) return null;
                        return (
                          <div key={ath}>
                            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white">
                              <span className="rounded-full bg-[#39d98a]/15 px-2 py-0.5 text-[#39d98a]">
                                {ath === "male" ? (lang === "ar" ? "نسخة الرجال" : "Men's set") : (lang === "ar" ? "نسخة البنات" : "Women's set")}
                              </span>
                              <span className="text-[#6b7280]">{set.length} {lang === "ar" ? "صور" : "images"}</span>
                            </div>
                            <div className="space-y-3">
                              {(["start", "end"] as const).map((pos) => {
                                const group = set.filter((im: any) => im.kind === pos);
                                if (!group.length) return null;
                                return (
                                  <div key={pos}>
                                    <div className="mb-1.5 text-[10px] uppercase tracking-wider text-[#9aa3af]">
                                      {pos === "start" ? (lang === "ar" ? "وضعية البداية" : "Start position") : (lang === "ar" ? "وضعية النهاية" : "End position")}
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                      {group.map((im: any, i: number) => (
                                        <a key={i} href={im.url} target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-lg border border-[#2c3038] bg-[#15171b]">
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img src={im.url} alt={im.alt || ""} className="aspect-[3/2] w-full object-cover opacity-85 transition group-hover:opacity-100" loading="lazy" />
                                          <span className="absolute bottom-1 start-1 rounded bg-[#101114]/85 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#c7ccd4]">
                                            {im.angle === "side" ? (lang === "ar" ? "جانبي" : "side") : im.angle === "three-quarter" ? (lang === "ar" ? "٣/٤" : "45°") : im.angle === "front" ? (lang === "ar" ? "أمامي" : "front") : im.angle}
                                          </span>
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                              {set.filter((im: any) => im.kind === "anatomy").map((im: any, i: number) => (
                                <div key={`an-${i}`}>
                                  <div className="mb-1.5 text-[10px] uppercase tracking-wider text-[#ff9f43]">{lang === "ar" ? "العضلات المستهدفة" : "Target muscles"}</div>
                                  <a href={im.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-[#2c3038]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={im.url} alt={im.alt || ""} className="aspect-[3/2] w-full object-cover" loading="lazy" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2c3038] p-4">
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#9aa3af]">
                <span><b className="text-white">{t.ex.setsReps[lang]}:</b> {e.setsReps}</span>
                <span><b className="text-white">{t.ex.rest[lang]}:</b> {e.restSeconds}s</span>
                <span><b className="text-white">{t.ex.equipment[lang]}:</b> {e.equipment}</span>
              </div>
              <FavoriteButton kind="exercise" itemId={e.id} initial={!!fav} labels={{ save: t.cta.save[lang], saved: t.cta.saved[lang] }} loggedIn={!!user} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {block(t.ex.start[lang], A(e.startAr, e.startEn))}
            {block(t.ex.breathing[lang], A(e.breathingAr, e.breathingEn))}
          </div>
          <div className="mt-4">{block(t.ex.steps[lang], A(e.stepsAr, e.stepsEn), true)}</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {block(t.ex.mistakes[lang], A(e.mistakesAr, e.mistakesEn))}
            {block(t.ex.safety[lang], A(e.safetyAr, e.safetyEn))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {block(t.ex.alternatives[lang], A(e.alternativesAr, e.alternativesEn))}
            {block(t.ex.beginner[lang], A(e.beginnerAr, e.beginnerEn))}
          </div>

          {(() => {
            const poster = (e.images || []).find((im: any) => im.kind === "poster");
            if (!poster) return null;
            return (
              <div className="card mt-4 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold">{lang === "ar" ? "بوستر التمرين" : "Exercise poster"}</h2>
                  <a href={poster.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#39d98a]">
                    {lang === "ar" ? "افتح بالحجم الكامل" : "Open full size"} ↗
                  </a>
                </div>
                <a href={poster.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-[#2c3038]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={poster.url} alt={lang === "ar" ? e.nameAr : e.nameEn} className="w-full" loading="lazy" />
                </a>
              </div>
            );
          })()}

          <div className="card mt-4 p-5">
            <h2 className="mb-3 font-display text-base font-bold">{t.ex.video[lang]}</h2>
            {e.videoUrl ? (
              /^https?:\/\//.test(e.videoUrl) && !/\.(mp4|webm|ogg|mov)(\?|$)/i.test(e.videoUrl) ? (
                <a href={e.videoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  {lang === "ar" ? "افتح الفيديو" : "Open video"} ↗
                </a>
              ) : (
                <div className="overflow-hidden rounded-xl border border-[#2c3038] bg-black">
                  <video controls playsInline preload="metadata" poster={(e.images || []).find((im: any) => im.kind === "end")?.url || e.imageUrl || undefined} className="aspect-video w-full bg-black">
                    <source src={e.videoUrl} />
                  </video>
                </div>
              )
            ) : (
              <p className="text-sm leading-7 text-[#9aa3af]">{t.ex.videoEmpty[lang]}</p>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="label mb-2">{t.ex.muscles[lang]}</h3>
            <div className="flex flex-wrap gap-1.5">
              {A(e.musclesAr, e.musclesEn).map((m, i) => (
                <span key={i} className="chip">{m}</span>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="label mb-2">{t.ex.alternatives[lang]}</h3>
            <p className="text-sm leading-7 text-[#c7ccd4]">{A(e.alternativesAr, e.alternativesEn).slice(0, 3).join(" · ")}</p>
          </div>
          <Link href="/exercises" className="btn-secondary w-full">{t.cta.back[lang]}</Link>
        </aside>
      </div>
    </div>
  );
}
