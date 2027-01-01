"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession, getCurrentUser } from "@/lib/session";
import { emailConfigured, resetEmail, sendEmail, siteUrl } from "@/lib/email";

export type ActionState = { error?: string; ok?: string; link?: string } | null;

function str(fd: FormData, k: string) {
  return String(fd.get(k) || "").trim();
}

export async function registerAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") || "");
  if (!name || !email || password.length < 8) return { error: "weak" };
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { error: "exists" };
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: hashPassword(password),
      age: fd.get("age") ? Number(fd.get("age")) : null,
      gender: str(fd, "gender") || null,
      heightCm: fd.get("heightCm") ? Number(fd.get("heightCm")) : null,
      weightKg: fd.get("weightKg") ? Number(fd.get("weightKg")) : null,
      activityLevel: str(fd, "activityLevel") || null,
      experience: str(fd, "experience") || null,
      workoutPlace: str(fd, "workoutPlace") || null,
      daysPerWeek: fd.get("daysPerWeek") ? Number(fd.get("daysPerWeek")) : null,
      goal: str(fd, "goal") || null,
      dietaryNotes: str(fd, "dietaryNotes") || null,
      preferredTypes: fd.getAll("preferredTypes").map(String),
    },
  });
  await prisma.notification.create({
    data: {
      userId: user.id,
      titleAr: "أهلًا بيك في BODA FITNESS",
      titleEn: "Welcome to BODA FITNESS",
      bodyAr: "ابدأ من مكتبة التمارين أو من جدول المبتدئين، وابدأ بأوزان خفيفة أول أسبوع.",
      bodyEn: "Start from the exercise library or the beginner program, and keep weights light the first week.",
      kind: "welcome",
    },
  });
  await createSession(user.id);
  redirect("/dashboard");
}

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") || "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) return { error: "bad" };
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "auth" };
  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: str(fd, "name") || user.name,
      age: fd.get("age") ? Number(fd.get("age")) : null,
      gender: str(fd, "gender") || null,
      heightCm: fd.get("heightCm") ? Number(fd.get("heightCm")) : null,
      weightKg: fd.get("weightKg") ? Number(fd.get("weightKg")) : null,
      activityLevel: str(fd, "activityLevel") || null,
      experience: str(fd, "experience") || null,
      workoutPlace: str(fd, "workoutPlace") || null,
      daysPerWeek: fd.get("daysPerWeek") ? Number(fd.get("daysPerWeek")) : null,
      goal: str(fd, "goal") || null,
      dietaryNotes: str(fd, "dietaryNotes") || null,
      preferredTypes: fd.getAll("preferredTypes").map(String),
    },
  });
  revalidatePath("/dashboard");
  return { ok: "saved" };
}

/**
 * DORMANT: no page calls this since password recovery moved to the admin's
 * Telegram (see src/lib/support.ts and /forgot-password). Kept, with the Resend
 * transport in src/lib/email.ts, so the email path stays complete if it is ever
 * switched back on. Nothing in the UI promises email.
 */
export async function forgotAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, "email").toLowerCase();
  const configured = emailConfigured();
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = randomBytes(24).toString("hex");
    await prisma.passwordReset.create({
      data: { userId: user.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    if (configured) {
      const sent = await sendEmail(resetEmail(user.email, user.name, `${siteUrl()}/reset-password/${token}`));
      if (!sent.ok) return { error: "send_failed" };
    }
  }

  // The answer is the same whether or not the address exists, so accounts cannot be probed.
  if (!configured) return { ok: "no_email" };
  return { ok: "sent" };
}

export async function resetAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const token = str(fd, "token");
  const password = String(fd.get("password") || "");
  if (password.length < 8) return { error: "weak" };
  const hash = createHash("sha256").update(token).digest("hex");
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash: hash } });
  if (!row || row.used || row.expiresAt.getTime() < Date.now()) return { error: "expired" };
  await prisma.user.update({ where: { id: row.userId }, data: { passwordHash: hashPassword(password) } });
  await prisma.passwordReset.update({ where: { id: row.id }, data: { used: true } });
  return { ok: "done" };
}

export async function markNotificationsRead() {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  revalidatePath("/dashboard");
}
