import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
export async function POST(req: Request) {
  const b = await req.json();
  const name = String(b.name || "").slice(0, 120);
  const email = String(b.email || "").slice(0, 160);
  const subject = String(b.subject || "").slice(0, 160);
  const body = String(b.body || "").slice(0, 4000);
  if (!name || !email || !body) return NextResponse.json({ error: "missing" }, { status: 400 });
  await prisma.message.create({ data: { name, email, subject: subject || "—", body } });
  return NextResponse.json({ ok: true });
}
