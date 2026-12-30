import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user });
}
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      gender: b.gender ?? user.gender,
      weightKg: b.weightKg ? Number(b.weightKg) : user.weightKg,
      heightCm: b.heightCm ? Number(b.heightCm) : user.heightCm,
      age: b.age ? Number(b.age) : user.age,
      activityLevel: b.activityLevel ?? user.activityLevel,
      goal: b.goal ?? user.goal,
    },
  });
  return NextResponse.json({ ok: true });
}
