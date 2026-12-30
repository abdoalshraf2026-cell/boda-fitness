import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "node:fs";
import { scryptSync, randomBytes } from "node:crypto";

const prisma = new PrismaClient();
const read = (p) => JSON.parse(readFileSync(new URL(`../content/${p}`, import.meta.url), "utf8"));
const hasImg = (p) => existsSync(new URL(`../public${p}`, import.meta.url));

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const N = 16384, r = 8, p = 1;
  const hash = scryptSync(password, salt, 64, { N, r, p }).toString("hex");
  return `scrypt$${N}$${r}$${p}$${salt}$${hash}`;
}

async function main() {
  // ---------- exercises ----------
  const ex = read("exercises.json");
  const K = ex.keys;
  let exCount = 0;
  for (const row of ex.rows) {
    const o = Object.fromEntries(K.map((k, i) => [k, row[i]]));
    const image = hasImg(`/img/ex/${o.slug}.jpg`) ? `/img/ex/${o.slug}.jpg` : null;
    const data = {
      nameAr: o.nameAr, nameEn: o.nameEn, group: o.group, equipment: o.equipment, place: o.place, level: o.level,
      summaryAr: o.summaryAr, summaryEn: o.summaryEn,
      startAr: o.startAr, startEn: o.startEn, stepsAr: o.stepsAr, stepsEn: o.stepsEn,
      breathingAr: o.breathingAr, breathingEn: o.breathingEn, mistakesAr: o.mistakesAr, mistakesEn: o.mistakesEn,
      safetyAr: o.safetyAr, safetyEn: o.safetyEn, alternativesAr: o.alternativesAr, alternativesEn: o.alternativesEn,
      beginnerAr: o.beginnerAr, beginnerEn: o.beginnerEn, musclesAr: o.musclesAr, musclesEn: o.musclesEn,
      setsReps: o.setsReps, restSeconds: Number(o.restSeconds) || 60, featured: !!o.featured,
      art: o.slug, published: true,
      ...(image ? { imageUrl: image } : {}),
    };
    await prisma.exercise.upsert({ where: { slug: o.slug }, update: data, create: { slug: o.slug, ...data } });
    exCount++;
  }

  // ---------- diets ----------
  const diets = read("diets.json");
  for (const d of diets) {
    const data = {
      nameAr: d.nameAr, nameEn: d.nameEn, goalAr: d.goalAr, goalEn: d.goalEn,
      descriptionAr: d.descriptionAr, descriptionEn: d.descriptionEn,
      proteinAr: d.proteinAr, proteinEn: d.proteinEn, carbsAr: d.carbsAr, carbsEn: d.carbsEn,
      fatsAr: d.fatsAr, fatsEn: d.fatsEn, produceAr: d.produceAr, produceEn: d.produceEn,
      swapsAr: d.swapsAr, swapsEn: d.swapsEn, hydrationAr: d.hydrationAr, hydrationEn: d.hydrationEn,
      audience: d.audience, budget: d.budget, published: true,
    };
    const plan = await prisma.dietPlan.upsert({ where: { slug: d.slug }, update: data, create: { slug: d.slug, ...data } });
    await prisma.meal.deleteMany({ where: { dietPlanId: plan.id } });
    let i = 0;
    for (const m of d.meals) {
      await prisma.meal.create({
        data: {
          dietPlanId: plan.id, slot: m.slot, order: i++,
          nameAr: m.nameAr, nameEn: m.nameEn, itemsAr: m.itemsAr, itemsEn: m.itemsEn,
          kcal: m.kcal ?? null, proteinG: m.proteinG ?? null, carbsG: m.carbsG ?? null, fatsG: m.fatsG ?? null,
        },
      });
    }
  }

  // ---------- programs ----------
  const programs = read("programs.json");
  for (const p of programs) {
    const data = {
      nameAr: p.nameAr, nameEn: p.nameEn, level: p.level, daysPerWeek: p.daysPerWeek, place: p.place, goal: p.goal,
      descriptionAr: p.descriptionAr, descriptionEn: p.descriptionEn, published: true,
    };
    const prog = await prisma.program.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
    await prisma.programDay.deleteMany({ where: { programId: prog.id } });
    for (const d of p.days) {
      const day = await prisma.programDay.create({
        data: {
          programId: prog.id, dayIndex: d.dayIndex, titleAr: d.titleAr, titleEn: d.titleEn,
          isRest: !!d.isRest, noteAr: d.noteAr ?? null, noteEn: d.noteEn ?? null,
        },
      });
      let i = 0;
      for (const it of d.items || []) {
        await prisma.programItem.create({
          data: {
            dayId: day.id, order: i++, nameAr: it.nameAr, nameEn: it.nameEn, slug: it.slug ?? null,
            sets: String(it.sets), reps: String(it.reps), restSec: Number(it.restSec) || 60,
          },
        });
      }
    }
  }

  // ---------- articles ----------
  const arts = read("articles.json");
  for (const a of arts) {
    const data = {
      titleAr: a.titleAr, titleEn: a.titleEn, excerptAr: a.excerptAr, excerptEn: a.excerptEn,
      bodyAr: a.bodyAr, bodyEn: a.bodyEn, category: a.category, published: true,
    };
    await prisma.article.upsert({ where: { slug: a.slug }, update: data, create: { slug: a.slug, ...data } });
  }

  // ---------- categories ----------
  const cats = [
    ["chest", "الصدر", "Chest", "group"], ["back", "الظهر", "Back", "group"], ["shoulders", "الأكتاف", "Shoulders", "group"],
    ["arms", "الذراع", "Arms", "group"], ["legs", "الأرجل", "Legs", "group"], ["abs", "البطن", "Abs", "group"],
    ["cardio", "الكارديو", "Cardio", "group"], ["fullbody", "جسم كامل", "Full body", "group"],
    ["beginner", "مبتدئ", "Beginner", "level"], ["intermediate", "متوسط", "Intermediate", "level"], ["advanced", "متقدم", "Advanced", "level"],
  ];
  let order = 0;
  for (const [slug, nameAr, nameEn, kind] of cats) {
    await prisma.category.upsert({ where: { slug }, update: { nameAr, nameEn, kind, order: order++ }, create: { slug, nameAr, nameEn, kind, order } });
  }

  // ---------- admin ----------
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bodafitness.dev").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    await prisma.user.create({
      data: { email: adminEmail, name: "BODA Admin", passwordHash: hashPassword(adminPassword), role: "ADMIN", locale: "ar" },
    });
  } else {
    await prisma.user.update({ where: { id: existing.id }, data: { role: "ADMIN", passwordHash: hashPassword(adminPassword) } });
  }

  const counts = {
    exercises: await prisma.exercise.count(),
    diets: await prisma.dietPlan.count(),
    meals: await prisma.meal.count(),
    programs: await prisma.program.count(),
    articles: await prisma.article.count(),
    users: await prisma.user.count(),
  };
  console.log("seed done", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
