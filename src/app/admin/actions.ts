"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getEntity } from "@/lib/admin-config";
import { hashPassword } from "@/lib/password";

async function guard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

function coerce(field: any, fd: FormData) {
  if (field.type === "bool") return fd.get(field.key) === "on";
  if (field.type === "number") {
    const v = fd.get(field.key);
    return v === null || v === "" ? null : Number(v);
  }
  if (field.type === "list") {
    return String(fd.get(field.key) || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const v = fd.get(field.key);
  return v === null || v === "" ? (field.type === "text" || field.type === "textarea" ? "" : null) : String(v);
}

export async function saveEntity(entityKey: string, id: string | null, fd: FormData) {
  await guard();
  const entity = getEntity(entityKey);
  if (!entity) throw new Error("BAD ENTITY");
  const data: Record<string, any> = {};
  for (const f of entity.fields) {
    if (f.key === "id") continue;
    if (f.type === "image") {
      const v = fd.get(f.key);
      if (typeof v === "string" && v.trim()) data[f.key] = v.trim();
      continue;
    }
    data[f.key] = coerce(f, fd);
  }
  const model = (prisma as any)[entity.model];
  if (id && id !== "new") {
    await model.update({ where: { id }, data });
  } else {
    await model.create({ data });
  }
  revalidatePath(`/admin/${entityKey}`);
  revalidatePath("/");
  redirect(`/admin/${entityKey}`);
}

export type SetPasswordResult = { ok?: true; error?: "weak" | "missing" };

/** Set a student's password from the admin panel. Works with no email provider. */
export async function adminSetPassword(userId: string, fd: FormData): Promise<SetPasswordResult> {
  await guard();
  const password = String(fd.get("password") || "");
  if (!userId) return { error: "missing" };
  if (password.length < 8) return { error: "weak" };
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: hashPassword(password) } });
  // A new password signs the student out everywhere, and any pending reset link dies with it.
  await prisma.session.deleteMany({ where: { userId } });
  await prisma.passwordReset.updateMany({ where: { userId, used: false }, data: { used: true } });
  revalidatePath(`/admin/users/${userId}`);
  return { ok: true };
}

export async function deleteEntity(entityKey: string, id: string) {
  await guard();
  const entity = getEntity(entityKey);
  if (!entity) throw new Error("BAD ENTITY");
  await (prisma as any)[entity.model].delete({ where: { id } });
  revalidatePath(`/admin/${entityKey}`);
}

export async function uploadImage(fd: FormData) {
  await guard();
  const file = fd.get("file") as File | null;
  if (!file || !file.size) return { error: "no file" };
  const bytes = Buffer.from(await file.arrayBuffer());
  const media = await prisma.media.create({
    data: { filename: file.name || "upload", mimeType: file.type || "image/jpeg", byteSize: bytes.length, data: bytes },
  });
  return { url: `/api/media-file/${media.id}` };
}

export async function addExerciseImage(exerciseId: string, kind: string, fd: FormData) {
  await guard();
  const file = fd.get("file") as File | null;
  if (!file || !file.size) return { error: "no file" };
  const bytes = Buffer.from(await file.arrayBuffer());
  const media = await prisma.media.create({
    data: { filename: file.name || "exercise.jpg", mimeType: file.type || "image/jpeg", byteSize: bytes.length, data: bytes },
  });
  const count = await prisma.exerciseImage.count({ where: { exerciseId } });
  await prisma.exerciseImage.create({
    data: { exerciseId, kind, url: `/api/media-file/${media.id}`, order: count },
  });
  revalidatePath(`/admin/exercises/${exerciseId}`);
  revalidatePath("/library");
  return { ok: true };
}

export async function deleteExerciseImage(id: string, exerciseId: string) {
  await guard();
  await prisma.exerciseImage.delete({ where: { id } });
  revalidatePath(`/admin/exercises/${exerciseId}`);
  revalidatePath("/library");
}

export async function setExerciseVideo(exerciseId: string, fd: FormData) {
  await guard();
  const file = fd.get("file") as File | null;
  if (file && file.size) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const media = await prisma.media.create({
      data: { filename: file.name || "exercise-video.mp4", mimeType: file.type || "video/mp4", byteSize: bytes.length, data: bytes },
    });
    await prisma.exercise.update({ where: { id: exerciseId }, data: { videoUrl: `/api/media-file/${media.id}` } });
  }
  revalidatePath(`/admin/exercises/${exerciseId}`);
  return { ok: true };
}

export async function setExerciseVideoUrl(exerciseId: string, url: string) {
  await guard();
  const clean = String(url || "").trim();
  await prisma.exercise.update({ where: { id: exerciseId }, data: { videoUrl: clean || null } });
  revalidatePath(`/admin/exercises/${exerciseId}`);
  return { ok: true };
}
