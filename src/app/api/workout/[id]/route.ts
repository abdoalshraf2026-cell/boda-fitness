import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { type SessionExercise, countDone, normalizeProgress } from "@/lib/workout";

export const dynamic = "force-dynamic";

/**
 * Save the live state of a session (which sets are checked) so a reload, a
 * closed tab or a phone that locks does not lose the session.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const session = await prisma.workoutSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (session.status !== "active") return NextResponse.json({ error: "closed" }, { status: 409 });

  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_body" }, { status: 400 });
  }

  const exercises = (session.exercises as unknown as SessionExercise[]) || [];
  const raw = (body as { progress?: unknown } | null)?.progress;
  const progress = normalizeProgress(raw, exercises);
  const done = countDone(progress);

  await prisma.workoutSession.update({ where: { id: session.id }, data: { progress, doneSets: done } });

  return NextResponse.json({ ok: true, doneSets: done, totalSets: session.totalSets });
}
