import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { WorkoutRunner } from "@/components/workout-session";
import { type SessionExercise, normalizeProgress } from "@/lib/workout";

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
  const progress = normalizeProgress(session.progress, exercises);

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
