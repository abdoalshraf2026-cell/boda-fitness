import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { WorkoutRunner } from "@/components/workout-session";
import { type Progress, type SessionExercise, normalizeProgress } from "@/lib/workout";

export const dynamic = "force-dynamic";
export const metadata = { title: "جلسة تمرين" };

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = await getLang();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/workout/${id}`)}`);

  const session = await prisma.workoutSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) notFound();
  if (session.status === "completed") redirect("/dashboard?done=1");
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
