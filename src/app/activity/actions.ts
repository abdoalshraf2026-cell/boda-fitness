"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { isActivityKind } from "@/lib/activity";

/** Log a session done outside a program: cardio, a walk, stretching, anything. */
export async function logActivityAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const kind = String(fd.get("kind") || "");
  const rawMinutes = Number(fd.get("minutes") || 0);
  const minutes = Math.max(1, Math.min(600, Math.round(Number.isFinite(rawMinutes) ? rawMinutes : 0)));
  const note = String(fd.get("note") || "").trim().slice(0, 160);

  if (!isActivityKind(kind) || !Number.isFinite(rawMinutes) || rawMinutes <= 0) {
    revalidatePath("/dashboard");
    return;
  }

  await prisma.activity.create({
    data: { userId: user.id, kind, minutes, noteAr: note || null, noteEn: note || null },
  });
  revalidatePath("/dashboard");
}
