import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/actions";
import { deleteActivityAction, startWorkoutAction } from "@/app/workout/actions";
import { currentDay, nextDay, positionLabel } from "@/lib/enrollment";
import { calcTargets, mealSplit } from "@/lib/nutrition";
import { ProfileForm } from "./profile-form";
import { LogActivity } from "./log-activity";
import { activityLabel } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة التحكم" };

const BAR_AREA = 128;

/** Pixel height for a bar, so a value always has a visible, proportional bar. */
function barHeight(minutes: number, max: number) {
  if (!minutes) return 3;
  return Math.max(6, Math.round((minutes / max) * BAR_AREA));
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { done } = await searchParams;
  const lang = await getLang();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [favorites, activities, notifications, activeSession, enrollment] = await Promise.all([
    prisma.favorite.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.activity.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, take: 30 }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.workoutSession.findFirst({ where: { userId: user.id, status: "active" }, orderBy: { startedAt: "desc" } }),
    prisma.programEnrollment.findFirst({
      where: { userId: user.id, active: true },
      include: { program: { include: { days: { orderBy: { dayIndex: "asc" } } } } },
    }),
  ]);

  const planDays = enrollment ? enrollment.program.days : [];
  const planDay = enrollment ? currentDay(enrollment.cursor, planDays) : null;
  const planNext = enrollment ? nextDay(enrollment.cursor, planDays) : null;
  const planPos = enrollment ? positionLabel(enrollment.cursor, planDays) : null;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  // Did they already train today? If so the plan waits for tomorrow instead of
  // pushing another session the same day.
  const trainedToday = Boolean(
    (enrollment?.lastSessionAt && new Date(enrollment.lastSessionAt) >= todayStart) ||
      (planDay &&
        (await prisma.workoutSession.findFirst({
          where: { userId: user.id, programDayId: planDay.id, status: "completed", finishedAt: { gte: todayStart } },
          select: { id: true },
        }))),
  );

  const sessionsByActivity = new Map(
    (
      await prisma.workoutSession.findMany({
        where: { userId: user.id, activityId: { in: activities.map((a) => a.id) } },
        select: { id: true, activityId: true },
      })
    ).map((s) => [s.activityId as string, s.id]),
  );

  const exIds = favorites.filter((f) => f.kind === "exercise").map((f) => f.itemId);
  const dietIds = favorites.filter((f) => f.kind === "diet").map((f) => f.itemId);
  const progIds = favorites.filter((f) => f.kind === "program").map((f) => f.itemId);
  const [exs, diets, progs] = await Promise.all([
    exIds.length ? prisma.exercise.findMany({ where: { id: { in: exIds } } }) : [],
    dietIds.length ? prisma.dietPlan.findMany({ where: { id: { in: dietIds } } }) : [],
    progIds.length ? prisma.program.findMany({ where: { id: { in: progIds } } }) : [],
  ]);

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const week = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const minutes = activities.filter((a) => new Date(a.date).toDateString() === d.toDateString()).reduce((s, a) => s + a.minutes, 0);
    return { day: d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { weekday: "short" }), minutes };
  });
  const maxMin = Math.max(30, ...week.map((w) => w.minutes));

  const targets =
    user.weightKg && user.heightCm && user.age
      ? calcTargets({
          sex: (user.gender as any) === "female" ? "female" : "male",
          weightKg: user.weightKg,
          heightCm: user.heightCm,
          age: user.age,
          activity: (["low", "moderate", "high"].includes(String(user.activityLevel)) ? user.activityLevel : "moderate") as any,
          goal: (["fat_loss", "muscle", "maintain"].includes(String(user.goal)) ? user.goal : "maintain") as any,
        })
      : null;

  return (
    <div className="container-x py-10">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">{t.dash.welcome[lang]}، {user.name}</h1>
          <p className="mt-1 text-xs text-[#9aa3af]">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/calculator" className="btn-secondary !px-4 !py-2 text-xs">{lang === "ar" ? "حاسبة الاحتياج" : "Calorie calculator"}</Link>
          <form action={logoutAction}><button className="btn !px-4 !py-2 text-xs text-[#9aa3af] hover:text-white">{t.nav.logout[lang]}</button></form>
        </div>
      </div>

      {done === "1" && (
        <div className="mt-5 rounded-xl border border-[#39d98a]/40 bg-[#39d98a]/10 px-4 py-3 text-sm text-[#39d98a]">
          {lang === "ar" ? "تم تسجيل التمرين في سجل النشاط. كمّل بكرة إن شاء الله." : "Session logged in your activity history. Keep going tomorrow."}
        </div>
      )}

      {activeSession && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ff9f43]/40 bg-[#ff9f43]/10 px-4 py-3">
          <div className="text-sm">
            <span className="font-semibold text-[#ff9f43]">{lang === "ar" ? "عندك تمرين مفتوح" : "Session in progress"}</span>
            <span className="ms-2 text-xs text-[#c7ccd4]">
              {lang === "ar" ? activeSession.programNameAr : activeSession.programNameEn} — {lang === "ar" ? "اليوم" : "Day"} {activeSession.dayIndex} · {activeSession.doneSets}/{activeSession.totalSets}
            </span>
          </div>
          <Link href={`/workout/${activeSession.id}`} className="btn-amber !px-4 !py-2 text-xs">
            {lang === "ar" ? "كمّل التمرين" : "Continue session"}
          </Link>
        </div>
      )}

      <div className="mt-6 card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label">{lang === "ar" ? "خطتي" : "My plan"}</p>
            {enrollment && planDay && planPos ? (
              <>
                <h2 className="mt-1 font-display text-lg font-bold">
                  {lang === "ar" ? enrollment.program.nameAr : enrollment.program.nameEn}
                </h2>
                <p className="mt-1 text-xs text-[#9aa3af]">
                  {trainedToday ? (
                    <>
                      {lang === "ar" ? "التمرين الجاي" : "Next up"}: {lang === "ar" ? "يوم" : "day"} {planPos.index} / {planPos.total} ·{" "}
                      {lang === "ar" ? planDay.titleAr : planDay.titleEn}
                    </>
                  ) : (
                    <>
                      {lang === "ar" ? "يوم" : "Day"} {planPos.index} / {planPos.total} · {lang === "ar" ? planDay.titleAr : planDay.titleEn}
                      {planNext && (
                        <span className="ms-2 text-[#6b7280]">
                          · {lang === "ar" ? "بعده" : "next"}: {lang === "ar" ? planNext.titleAr : planNext.titleEn}
                        </span>
                      )}
                    </>
                  )}
                </p>
              </>
            ) : (
              <p className="mt-1 max-w-xl text-xs leading-6 text-[#9aa3af]">
                {lang === "ar"
                  ? "لسه مش متابع جدول. افتح أي جدول تدريبي واضغط «ابدأ الخطة»، وكل يوم هيجيلك هنا لوحده."
                  : "You are not following a program yet. Open any program, press Start this plan, and each day shows up here."}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {enrollment && planDay ? (
              trainedToday ? (
                <span className="rounded-full bg-[#39d98a]/10 px-3 py-2 text-xs font-semibold text-[#39d98a]">
                  {lang === "ar" ? "خلصت تمرين النهارده ✓" : "Today's session is done ✓"}
                </span>
              ) : (
                <form action={startWorkoutAction}>
                  <input type="hidden" name="programSlug" value={enrollment.program.slug} />
                  <input type="hidden" name="dayIndex" value={planDay.dayIndex} />
                  <button className="btn-primary !px-4 !py-2.5 text-xs">{lang === "ar" ? "ابدأ تمرين النهارده" : "Start today's session"}</button>
                </form>
              )
            ) : (
              <Link href="/programs" className="btn-secondary !px-4 !py-2.5 text-xs">
                {lang === "ar" ? "اختار جدول" : "Pick a program"}
              </Link>
            )}
            {enrollment && (
              <Link href={`/programs/${enrollment.program.slug}`} className="btn-ghost !px-3 !py-2 text-xs text-[#9aa3af]">
                {lang === "ar" ? "الجدول" : "Program"}
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-display text-base font-bold">{t.dash.weekChart[lang]}</h2>
          <div className="mt-5 flex h-40 items-end gap-2">
            {week.map((w, i) => (
              <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <span className={`text-[10px] font-semibold tabular-nums ${w.minutes ? "text-[#39d98a]" : "text-[#6b7280]"}`}>
                  {w.minutes || ""}
                </span>
                <div className="flex w-full items-end" style={{ height: BAR_AREA }}>
                  <div
                    className="w-full rounded-t-lg bg-[#39d98a]"
                    style={{ height: barHeight(w.minutes, maxMin), opacity: w.minutes ? 1 : 0.22 }}
                    title={`${w.minutes} ${t.dash.minutes[lang]}`}
                  />
                </div>
                <span className="text-[10px] text-[#6b7280]">{w.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-6 text-[#6b7280]">{t.dash.progressNote[lang]}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{lang === "ar" ? "احتياجك التقديري" : "Your targets"}</h2>
          {targets ? (
            <div className="mt-3 space-y-2 text-sm">
              <Row k={lang === "ar" ? "سعرات" : "Calories"} v={`${targets.target}`} accent />
              <Row k={lang === "ar" ? "بروتين" : "Protein"} v={`${targets.protein} g`} />
              <Row k={lang === "ar" ? "كارب" : "Carbs"} v={`${targets.carbs} g`} />
              <Row k={lang === "ar" ? "دهون" : "Fats"} v={`${targets.fats} g`} />
              <Row k={lang === "ar" ? "مياه" : "Water"} v={`${(targets.waterMl / 1000).toFixed(1)} L`} />
              <Link href="/calculator" className="mt-2 inline-block text-xs font-semibold text-[#39d98a]">{lang === "ar" ? "عدّل الأرقام" : "Adjust"} →</Link>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-6 text-[#9aa3af]">
              {lang === "ar" ? "كمّل بياناتك (العمر، الطول، الوزن) عشان نحسب احتياجك التقديري." : "Complete your details (age, height, weight) to see your estimated targets."}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold">{t.dash.activity[lang]}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <LogActivity lang={lang} />
            <Link href="/programs" className="text-xs font-semibold text-[#39d98a]">
              {lang === "ar" ? "ابدأ تمرين جديد ←" : "← Start a new session"}
            </Link>
          </div>
        </div>
        {activities.length === 0 ? (
          <p className="mt-3 text-xs leading-6 text-[#9aa3af]">
            {lang === "ar"
              ? "لسه مفيش نشاط مسجل. افتح أي يوم في جدول تدريبي واضغط «ابدأ التمرين»، والجلسة تتسجل هنا أول ما تخلص."
              : "Nothing logged yet. Open any program day, tap Start session, and the session lands here when you finish."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#2c3038]">
            {activities.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-white">
                      {activityLabel(a.kind, lang)}
                    </span>
                    <span className="text-[#9aa3af]">·</span>
                    <span className="tabular-nums text-[#39d98a]">{a.minutes} {t.dash.minutes[lang]}</span>
                    {sessionsByActivity.get(a.id) && (
                      <Link href={`/workout/${sessionsByActivity.get(a.id)}`} className="text-[11px] font-semibold text-[#39d98a] hover:underline">
                        {lang === "ar" ? "تفاصيل الجلسة" : "session detail"}
                      </Link>
                    )}
                    <span className="text-[11px] text-[#6b7280]">
                      {new Date(a.date).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  {(lang === "ar" ? a.noteAr : a.noteEn) && (
                    <p className="mt-0.5 truncate text-[11px] text-[#6b7280]">{lang === "ar" ? a.noteAr : a.noteEn}</p>
                  )}
                </div>
                <form action={deleteActivityAction}>
                  <input type="hidden" name="activityId" value={a.id} />
                  <button className="rounded-full border border-[#2c3038] px-3 py-1.5 text-[11px] text-[#9aa3af] transition hover:border-[#ff6b6b]/60 hover:text-[#ff6b6b]">
                    {lang === "ar" ? "حذف" : "Delete"}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedExercises[lang]}</h2>
          {exs.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {exs.map((e) => <li key={e.id}><Link href={`/exercises/${e.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? e.nameAr : e.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedDiets[lang]}</h2>
          {diets.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {diets.map((d) => <li key={d.id}><Link href={`/diets/${d.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? d.nameAr : d.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedPrograms[lang]}</h2>
          {progs.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {progs.map((p) => <li key={p.id}><Link href={`/programs/${p.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? p.nameAr : p.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.notifications[lang]}</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {notifications.length === 0 && <li className="text-xs text-[#9aa3af]">{lang === "ar" ? "لا إشعارات." : "No notifications."}</li>}
            {notifications.map((n) => (
              <li key={n.id} className="border-b border-[#2c3038] pb-3 last:border-0">
                <div className="font-semibold">{lang === "ar" ? n.titleAr : n.titleEn}</div>
                <div className="mt-1 text-xs leading-6 text-[#9aa3af]">{lang === "ar" ? n.bodyAr : n.bodyEn}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.auth.profileTitle[lang]}</h2>
          <ProfileForm user={user} lang={lang} />
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-[#2c3038] pb-1.5 text-sm last:border-0">
      <span className="text-[#9aa3af]">{k}</span>
      <span className={`font-semibold ${accent ? "text-[#39d98a]" : ""}`}>{v}</span>
    </div>
  );
}
