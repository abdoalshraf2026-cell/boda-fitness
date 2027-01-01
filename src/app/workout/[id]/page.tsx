import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { WorkoutRunner } from "@/components/workout-session";
import { type Progress, type SessionExercise, bestSet, countDone, mmss, normalizeProgress, setCount, volumeKg } from "@/lib/workout";

function exercisesOf(session: { exercises: unknown }): SessionExercise[] {
  return (session.exercises as unknown as SessionExercise[]) || [];
}

export const dynamic = "force-dynamic";
export const metadata = { title: "جلسة تمرين" };

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = await getLang();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/workout/${id}`)}`);

  const session = await prisma.workoutSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) notFound();
  if (session.status === "completed") {
    const done = normalizeProgress(session.progress, exercisesOf(session));
    return <CompletedSession session={session} exercises={exercisesOf(session)} progress={done} lang={lang} />;
  }
  if (session.status !== "active") redirect(`/programs/${session.programSlug}`);

  const exercises = (session.exercises as unknown as SessionExercise[]) || [];
  const stored = normalizeProgress(session.progress, exercises);

  // Prefill the load and reps from the last time this student trained this same
  // program day, so they are not retyping numbers they already know.
  const last = await prisma.workoutSession.findFirst({
    where: { userId: user.id, programDayId: session.programDayId, status: "completed" },
    orderBy: { finishedAt: "desc" },
  });
  const previous = last ? normalizeProgress(last.progress, exercises) : null;
  const progress: Progress = stored.map((row, i) =>
    row.map((set, j) => {
      if (set.done || set.w !== null || set.r !== null) return set;
      const prev = previous?.[i]?.[j];
      return prev ? { ...set, w: prev.w, r: prev.r } : set;
    }),
  );

  return (
    <WorkoutRunner
      sessionId={session.id}
      lang={lang}
      programName={lang === "ar" ? session.programNameAr : session.programNameEn}
      dayLabel={`${lang === "ar" ? "اليوم" : "Day"} ${session.dayIndex}`}
      dayTitle={lang === "ar" ? session.dayTitleAr : session.dayTitleEn}
      programSlug={session.programSlug}
      startedAtIso={session.startedAt.toISOString()}
      totalSets={session.totalSets}
      exercises={exercises}
      initialProgress={progress}
    />
  );
}

/** A finished session, read-only: what was trained, with what load, for how long. */
function CompletedSession({
  session,
  exercises,
  progress,
  lang,
}: {
  session: { id: string; programNameAr: string; programNameEn: string; dayIndex: number; dayTitleAr: string; dayTitleEn: string; programSlug: string; startedAt: Date; finishedAt: Date | null; durationSec: number | null; totalSets: number };
  exercises: SessionExercise[];
  progress: Progress;
  lang: "ar" | "en";
}) {
  const ar = lang === "ar";
  const done = countDone(progress);
  const volume = volumeKg(progress);
  const best = bestSet(progress);
  const when = session.finishedAt || session.startedAt;

  return (
    <div className="container-x max-w-3xl py-8">
      <p className="label">{ar ? session.programNameAr : session.programNameEn}</p>
      <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
        {ar ? "اليوم" : "Day"} {session.dayIndex} — {ar ? session.dayTitleAr : session.dayTitleEn}
      </h1>
      <p className="mt-1 text-xs text-[#9aa3af]">
        {new Date(when).toLocaleDateString(ar ? "ar-EG" : "en-US", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
        {" · "}
        {new Date(when).toLocaleTimeString(ar ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={ar ? "الوقت" : "Time"} value={mmss(session.durationSec || 0)} />
        <Stat label={ar ? "المجموعات" : "Sets"} value={`${done}/${session.totalSets}`} />
        <Stat label={ar ? "الحجم" : "Volume"} value={`${volume.toLocaleString(ar ? "ar-EG" : "en-US")} ${ar ? "كجم" : "kg"}`} accent={volume > 0} />
        <Stat label={ar ? "أعلى مجموعة" : "Best set"} value={best ? `${best.w} × ${best.r}` : "—"} />
      </div>

      <div className="mt-4 card p-5">
        <h2 className="font-display text-base font-bold">{ar ? "اللي عملته" : "What you did"}</h2>
        <div className="mt-3 space-y-3">
          {exercises.map((ex, i) => {
            const row = progress[i] || [];
            const rowDone = row.filter((s) => s.done).length;
            return (
              <div key={i} className="border-b border-[#2c3038] pb-3 last:border-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold">{ar ? ex.nameAr : ex.nameEn}</span>
                    <span className="ms-2 text-[11px] text-[#6b7280]">
                      {rowDone}/{setCount(ex.sets)} {ar ? "مجموعة" : "sets"}
                    </span>
                  </div>
                  {ex.slug && (
                    <Link href={`/exercises/${ex.slug}`} className="text-[11px] font-semibold text-[#39d98a]">
                      {ar ? "الشرح" : "guide"}
                    </Link>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {row.map((set, j) => (
                    <span
                      key={j}
                      className={`rounded-lg border px-2 py-1 text-[11px] tabular-nums ${
                        set.done ? "border-[#39d98a]/50 bg-[#39d98a]/10 text-[#39d98a]" : "border-[#2c3038] text-[#6b7280]"
                      }`}
                    >
                      {set.done
                        ? `${set.w ?? "—"} ${ar ? "كجم" : "kg"} × ${set.r ?? "—"}`
                        : `${ar ? "مجموعة" : "set"} ${j + 1}: ${ar ? "متعملتش" : "skipped"}`}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link href="/dashboard" className="btn-primary !px-5 !py-2.5 text-xs">{ar ? "لوحتي" : "Dashboard"}</Link>
        <Link href={`/programs/${session.programSlug}`} className="btn-secondary !px-4 !py-2.5 text-xs">{ar ? "الجدول" : "Program"}</Link>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="card p-3 text-center">
      <div className={`font-display text-lg font-extrabold tabular-nums ${accent ? "text-[#39d98a]" : ""}`}>{value}</div>
      <div className="mt-0.5 text-[10px] text-[#6b7280]">{label}</div>
    </div>
  );
}
