import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
export async function GET() {
  const plans = await prisma.dietPlan.findMany({ where: { published: true }, include: { meals: true } });
  return NextResponse.json({
    plans: plans.map((p) => ({
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      baseKcal: p.meals.reduce((a, m) => a + (m.kcal || 0), 0) || 2000,
    })),
  });
}
