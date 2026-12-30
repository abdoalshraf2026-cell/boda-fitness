import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const minutes = Math.max(0, Math.min(600, Number(body.minutes) || 0));
  await prisma.activity.create({ data: { userId: user.id, kind: String(body.kind || "training"), minutes, noteAr: body.note || null } });
  return NextResponse.json({ ok: true });
}
