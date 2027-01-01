import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { Breadcrumb } from "@/components/site";
import { FavoriteButton } from "@/components/client";
import { startWorkoutAction, startEnrollmentAction } from "@/app/workout/actions";
import { currentDay, positionLabel } from "@/lib/enrollment";

export const dynamic = "force-dynamic";

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const user = await getCurrentUser();
  const p = await prisma.program.findUnique({ where: { slug }, include: { days: { orderBy: { dayIndex: "asc" }, include: { items: { orderBy: { order: "asc" } } } } } });
  if (!p || !p.published) notFound();
  const fav = user ? await prisma.favorite.findFirst({ where: { userId: user.id, kind: "program", itemId: p.id } }) : null;
  const openSessions = user
    ? await prisma.workoutSession.findMany({ where: { userId: user.id, programId: p.id, status: "active" }, select: { id: true, programDayId: true } })
    : [];
  const openByDay = new Map(openSessions.map((s) => [s.programDayId, s.id]));
  const enrollment = user
    ? await prisma.programEnrollment.findFirst({ where: { userId: user.id, programId: p.id, active: true } })
    : null;
  const planDay = enrollment ? currentDay(enrollment.cursor, p.days) : null;
  const planPos = enrollment ? positionLabel(enrollment.cursor, p.days) : null;

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { href: "/programs", label: t.nav.programs[lang] }, { label: lang === "ar" ? p.nameAr : p.nameEn }]} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? p.nameAr : p.nameEn}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">{lang === "ar" ? p.descriptionAr : p.descriptionEn}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip chip-active">{p.level}</span>
            <span className="chip">{p.daysPerWeek} {lang === "ar" ? "أيام" : "days"}</span>
            <span className="chip">{p.place}</span>
          </div>
        </div>
        <div className="flex flex-col items-stretch gap-2">
          <FavoriteButton kind="program" itemId={p.id} initial={!!fav} labels={{ save: t.cta.save[lang], saved: t.cta.saved[lang] }} loggedIn={!!user} />
          <form action={startEnrollmentAction}>
            <input type="hidden" name="programSlug" value={p.slug} />
            <button className={enrollment ? "btn-secondary w-full !px-4 !py-2 text-xs" : "btn-primary w-full !px-4 !py-2 text-xs"}>
              {enrollment
                ? lang === "ar" ? "ابدأ الخطة من الأول" : "Restart this plan"
                : lang === "ar" ? "ابدأ الخطة" : "Start this plan"}
            </button>
          </form>
          {enrollment && planDay && planPos && (
            <p className="text-center text-[11px] text-[#39d98a]">
              {lang === "ar" ? "جدولك الحالي" : "Your current plan"} · {lang === "ar" ? "يوم" : "day"} {planPos.index}/{planPos.total}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {p.days.map((d: any) => (
          <div key={d.id} className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold">
                {t.program.day[lang]} {d.dayIndex} — {lang === "ar" ? d.titleAr : d.titleEn}
              </h2>
              {d.isRest ? (
                <span className="rounded-full bg-[#39d98a]/10 px-2.5 py-1 text-[10px] font-bold text-[#39d98a]">{t.program.restDay[lang]}</span>
              ) : planDay && planDay.id === d.id ? (
                <span className="rounded-full bg-[#ff9f43] px-2.5 py-1 text-[10px] font-bold text-[#1a1206]">
                  {lang === "ar" ? "النهارده" : "today"}
                </span>
              ) : null}
            </div>
            {d.isRest ? (
              <p className="mt-2 text-sm leading-7 text-[#9aa3af]">{t.program.restNote[lang]}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead>
                    <tr className="text-start text-[11px] uppercase tracking-wider text-[#6b7280]">
                      <th className="pb-2 text-start font-medium">{lang === "ar" ? "التمرين" : "Exercise"}</th>
                      <th className="pb-2 text-start font-medium">{lang === "ar" ? "مجموعات" : "Sets"}</th>
                      <th className="pb-2 text-start font-medium">{lang === "ar" ? "تكرارات" : "Reps"}</th>
                      <th className="pb-2 text-start font-medium">{t.ex.rest[lang]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.items.map((it: any) => (
                      <tr key={it.id} className="border-t border-[#2c3038]">
                        <td className="py-2.5">
                          {it.slug ? <Link href={`/exercises/${it.slug}`} className="font-medium text-white hover:text-[#39d98a]">{lang === "ar" ? it.nameAr : it.nameEn}</Link> : <span>{lang === "ar" ? it.nameAr : it.nameEn}</span>}
                        </td>
                        <td className="py-2.5 text-[#9aa3af]">{it.sets}</td>
                        <td className="py-2.5 text-[#9aa3af]">{it.reps}</td>
                        <td className="py-2.5 text-[#9aa3af]">{it.restSec}s</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {d.noteAr && <p className="mt-3 text-xs leading-6 text-[#6b7280]">{lang === "ar" ? d.noteAr : d.noteEn}</p>}
            {!d.isRest && d.items.length > 0 && (
              <form action={startWorkoutAction} className="mt-4 flex flex-wrap items-center gap-3">
                <input type="hidden" name="programSlug" value={p.slug} />
                <input type="hidden" name="dayIndex" value={d.dayIndex} />
                <button className="btn-primary !px-5 !py-2.5 text-xs">
                  {openByDay.get(d.id)
                    ? lang === "ar" ? "كمّل التمرين" : "Continue session"
                    : lang === "ar" ? "ابدأ التمرين" : "Start session"}
                </button>
                <span className="text-[11px] text-[#6b7280]">
                  {lang === "ar"
                    ? "مجموعة واحدة في المرة، مؤقت راحة، والجلسة بتتسجل في لوحتك."
                    : "One exercise at a time, a rest timer, and the session is saved to your dashboard."}
                </span>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
