import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/actions";
import { calcTargets, mealSplit } from "@/lib/nutrition";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة التحكم" };

export default async function Dashboard() {
  const lang = await getLang();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [favorites, activities, notifications] = await Promise.all([
    prisma.favorite.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.activity.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, take: 30 }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  const exIds = favorites.filter((f) => f.kind === "exercise").map((f) => f.itemId);
  const dietIds = favorites.filter((f) => f.kind === "diet").map((f) => f.itemId);
  const progIds = favorites.filter((f) => f.kind === "program").map((f) => f.itemId);
  const [exs, diets, progs] = await Promise.all([
    exIds.length ? prisma.exercise.findMany({ where: { id: { in: exIds } } }) : [],
    dietIds.length ? prisma.dietPlan.findMany({ where: { id: { in: dietIds } } }) : [],
    progIds.length ? prisma.program.findMany({ where: { id: { in: progIds } } }) : [],
  ]);

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const week = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const minutes = activities.filter((a) => new Date(a.date).toDateString() === d.toDateString()).reduce((s, a) => s + a.minutes, 0);
    return { day: d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { weekday: "short" }), minutes };
  });
  const maxMin = Math.max(60, ...week.map((w) => w.minutes));

  const targets =
    user.weightKg && user.heightCm && user.age
      ? calcTargets({
          sex: (user.gender as any) === "female" ? "female" : "male",
          weightKg: user.weightKg,
          heightCm: user.heightCm,
          age: user.age,
          activity: (["low", "moderate", "high"].includes(String(user.activityLevel)) ? user.activityLevel : "moderate") as any,
          goal: (["fat_loss", "muscle", "maintain"].includes(String(user.goal)) ? user.goal : "maintain") as any,
        })
      : null;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">{t.dash.welcome[lang]}، {user.name}</h1>
          <p className="mt-1 text-xs text-[#9aa3af]">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/calculator" className="btn-secondary !px-4 !py-2 text-xs">{lang === "ar" ? "حاسبة الاحتياج" : "Calorie calculator"}</Link>
          <form action={logoutAction}><button className="btn !px-4 !py-2 text-xs text-[#9aa3af] hover:text-white">{t.nav.logout[lang]}</button></form>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-display text-base font-bold">{t.dash.weekChart[lang]}</h2>
          <div className="mt-5 flex h-36 items-end gap-2">
            {week.map((w, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-lg bg-[#39d98a]" style={{ height: `${Math.max(4, (w.minutes / maxMin) * 100)}%`, opacity: w.minutes ? 1 : 0.25 }} />
                </div>
                <span className="text-[10px] text-[#6b7280]">{w.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-6 text-[#6b7280]">{t.dash.progressNote[lang]}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{lang === "ar" ? "احتياجك التقديري" : "Your targets"}</h2>
          {targets ? (
            <div className="mt-3 space-y-2 text-sm">
              <Row k={lang === "ar" ? "سعرات" : "Calories"} v={`${targets.target}`} accent />
              <Row k={lang === "ar" ? "بروتين" : "Protein"} v={`${targets.protein} g`} />
              <Row k={lang === "ar" ? "كارب" : "Carbs"} v={`${targets.carbs} g`} />
              <Row k={lang === "ar" ? "دهون" : "Fats"} v={`${targets.fats} g`} />
              <Row k={lang === "ar" ? "مياه" : "Water"} v={`${(targets.waterMl / 1000).toFixed(1)} L`} />
              <Link href="/calculator" className="mt-2 inline-block text-xs font-semibold text-[#39d98a]">{lang === "ar" ? "عدّل الأرقام" : "Adjust"} →</Link>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-6 text-[#9aa3af]">
              {lang === "ar" ? "كمّل بياناتك (العمر، الطول، الوزن) عشان نحسب احتياجك التقديري." : "Complete your details (age, height, weight) to see your estimated targets."}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedExercises[lang]}</h2>
          {exs.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {exs.map((e) => <li key={e.id}><Link href={`/exercises/${e.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? e.nameAr : e.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedDiets[lang]}</h2>
          {diets.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {diets.map((d) => <li key={d.id}><Link href={`/diets/${d.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? d.nameAr : d.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.savedPrograms[lang]}</h2>
          {progs.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {progs.map((p) => <li key={p.id}><Link href={`/programs/${p.slug}`} className="hover:text-[#39d98a]">{lang === "ar" ? p.nameAr : p.nameEn}</Link></li>)}
            </ul>
          ) : <p className="mt-3 text-xs text-[#9aa3af]">{t.dash.empty[lang]}</p>}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.dash.notifications[lang]}</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {notifications.length === 0 && <li className="text-xs text-[#9aa3af]">{lang === "ar" ? "لا إشعارات." : "No notifications."}</li>}
            {notifications.map((n) => (
              <li key={n.id} className="border-b border-[#2c3038] pb-3 last:border-0">
                <div className="font-semibold">{lang === "ar" ? n.titleAr : n.titleEn}</div>
                <div className="mt-1 text-xs leading-6 text-[#9aa3af]">{lang === "ar" ? n.bodyAr : n.bodyEn}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-base font-bold">{t.auth.profileTitle[lang]}</h2>
          <ProfileForm user={user} lang={lang} />
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-[#2c3038] pb-1.5 text-sm last:border-0">
      <span className="text-[#9aa3af]">{k}</span>
      <span className={`font-semibold ${accent ? "text-[#39d98a]" : ""}`}>{v}</span>
    </div>
  );
}
