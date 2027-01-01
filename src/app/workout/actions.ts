"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  type SessionExercise,
  countTotal,
  emptyProgress,
  minutesFromSeconds,
  normalizeProgress,
  countDone,
  volumeKg,
} from "@/lib/workout";
import { cursorAfter, trainingDays } from "@/lib/enrollment";

const MAX_SESSION_SECONDS = 6 * 60 * 60;

/**
 * Start (or resume) a session for one program day.
 * A second tap on the same day continues the session already in progress
 * instead of creating a duplicate.
 */
export async function startWorkoutAction(fd: FormData) {
  const slug = String(fd.get("programSlug") || "").trim();
  const dayIndex = Number(fd.get("dayIndex") || 0);
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/programs/${slug}`)}`);

  const program = await prisma.program.findUnique({
    where: { slug },
    include: { days: { include: { items: { orderBy: { order: "asc" } } } } },
  });
  const day = program?.days.find((d) => d.dayIndex === dayIndex);
  if (!program || !day || day.isRest || day.items.length === 0) redirect(`/programs/${slug}`);

  const running = await prisma.workoutSession.findFirst({
    where: { userId: user.id, programDayId: day.id, status: "active" },
    orderBy: { startedAt: "desc" },
  });
  if (running) redirect(`/workout/${running.id}`);

  const exercises: SessionExercise[] = day.items.map((it, i) => ({
    order: i,
    nameAr: it.nameAr,
    nameEn: it.nameEn,
    slug: it.slug,
    sets: it.sets,
    reps: it.reps,
    restSec: it.restSec,
  }));

  const session = await prisma.workoutSession.create({
    data: {
      userId: user.id,
      programId: program.id,
      programDayId: day.id,
      programSlug: program.slug,
      programNameAr: program.nameAr,
      programNameEn: program.nameEn,
      dayIndex: day.dayIndex,
      dayTitleAr: day.titleAr,
      dayTitleEn: day.titleEn,
      status: "active",
      totalSets: countTotal(exercises),
      exercises,
      progress: emptyProgress(exercises),
    },
  });
  redirect(`/workout/${session.id}`);
}

/**
 * Finish a session: write the Activity the dashboard already reads, so the
 * weekly chart moves without any extra wiring.
 */
export async function finishWorkoutAction(fd: FormData) {
  const id = String(fd.get("sessionId") || "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const session = await prisma.workoutSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) redirect("/dashboard");

  if (session.status === "completed") redirect("/dashboard?done=1");

  const exercises = (session.exercises as unknown as SessionExercise[]) || [];
  const progress = normalizeProgress(session.progress, exercises);
  const done = countDone(progress);
  const volume = volumeKg(progress);
  const seconds = Math.min(
    MAX_SESSION_SECONDS,
    Math.max(0, Math.round((Date.now() - session.startedAt.getTime()) / 1000)),
  );
  const minutes = minutesFromSeconds(seconds);

  const activity = await prisma.activity.create({
    data: {
      userId: user.id,
      kind: "training",
      minutes,
      date: new Date(),
      noteAr: `${session.programNameAr} — اليوم ${session.dayIndex}: ${session.dayTitleAr} (${done}/${session.totalSets} مجموعة${volume ? ` · ${volume.toLocaleString("ar-EG")} كجم` : ""})`,
      noteEn: `${session.programNameEn} — day ${session.dayIndex}: ${session.dayTitleEn} (${done}/${session.totalSets} sets${volume ? ` · ${volume.toLocaleString("en-US")} kg` : ""})`,
    },
  });

  await prisma.workoutSession.update({
    where: { id: session.id },
    data: {
      status: "completed",
      finishedAt: new Date(),
      durationSec: seconds,
      doneSets: done,
      progress,
      activityId: activity.id,
    },
  });

  // If this day belongs to the program the student is following, move the plan on.
  const enrollment = await prisma.programEnrollment.findFirst({
    where: { userId: user.id, programId: session.programId, active: true },
    include: { program: { include: { days: { orderBy: { dayIndex: "asc" } } } } },
  });
  if (enrollment) {
    const days = trainingDays(enrollment.program.days);
    const current = days[Math.min(Math.max(enrollment.cursor, 0), Math.max(0, days.length - 1))];
    if (current && current.id === session.programDayId) {
      await prisma.programEnrollment.update({
        where: { id: enrollment.id },
        data: { cursor: cursorAfter(enrollment.cursor, enrollment.program.days), lastSessionAt: new Date() },
      });
    }
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?done=1");
}

/** Follow a program: one active plan per student, starting at its first training day. */
export async function startEnrollmentAction(fd: FormData) {
  const slug = String(fd.get("programSlug") || "").trim();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/programs/${slug}`)}`);

  const program = await prisma.program.findUnique({
    where: { slug },
    include: { days: { orderBy: { dayIndex: "asc" } } },
  });
  if (!program || trainingDays(program.days).length === 0) redirect(`/programs/${slug}`);

  await prisma.programEnrollment.updateMany({ where: { userId: user.id, active: true }, data: { active: false } });
  const existing = await prisma.programEnrollment.findFirst({ where: { userId: user.id, programId: program.id } });
  if (existing) {
    await prisma.programEnrollment.update({ where: { id: existing.id }, data: { active: true, cursor: 0, startedAt: new Date() } });
  } else {
    await prisma.programEnrollment.create({ data: { userId: user.id, programId: program.id } });
  }

  revalidatePath("/dashboard");
  revalidatePath(`/programs/${slug}`);
  redirect(`/programs/${slug}`);
}

/** Stop following a program without deleting the history. */
export async function stopEnrollmentAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await prisma.programEnrollment.updateMany({ where: { userId: user.id, active: true }, data: { active: false } });
  revalidatePath("/dashboard");
  redirect("/programs");
}

/** Throw away an unfinished session. */
export async function abandonWorkoutAction(fd: FormData) {
  const id = String(fd.get("sessionId") || "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await prisma.workoutSession.updateMany({
    where: { id, userId: user.id, status: "active" },
    data: { status: "abandoned" },
  });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

/** Delete one row from the activity log (and unlink the session it came from). */
export async function deleteActivityAction(fd: FormData) {
  const id = String(fd.get("activityId") || "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await prisma.activity.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/dashboard");
}
