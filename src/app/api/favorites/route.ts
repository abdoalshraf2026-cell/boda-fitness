import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { kind, itemId } = await req.json();
  if (!kind || !itemId) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const existing = await prisma.favorite.findUnique({ where: { userId_kind_itemId: { userId: user.id, kind, itemId } } });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }
  await prisma.favorite.create({ data: { userId: user.id, kind, itemId } });
  return NextResponse.json({ saved: true });
}
