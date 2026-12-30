import Link from "next/link";
import { prisma } from "@/lib/db";
import { StatTile } from "@/components/site";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const [ex, di, pr, ar, vi, us, ms, media, resets] = await Promise.all([
    prisma.exercise.count(),
    prisma.dietPlan.count(),
    prisma.program.count(),
    prisma.article.count(),
    prisma.video.count(),
    prisma.user.count(),
    prisma.message.count({ where: { handled: false } }),
    prisma.media.count(),
    prisma.passwordReset.count({ where: { used: false } }),
  ]);
  const top = await prisma.exercise.findMany({ orderBy: { views: "desc" }, take: 5 });
  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold">لوحة الإدارة</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile value={`${ex}`} label="تمارين" accent />
        <StatTile value={`${di}`} label="أنظمة" />
        <StatTile value={`${pr}`} label="جداول" />
        <StatTile value={`${ar}`} label="مقالات" />
        <StatTile value={`${vi}`} label="فيديوهات" />
        <StatTile value={`${us}`} label="مستخدمون" />
        <StatTile value={`${ms}`} label="رسائل جديدة" />
        <StatTile value={`${media}`} label="صور مرفوعة" />
      </div>
      {resets > 0 && (
        <div className="card mt-4 p-4 text-xs leading-6 text-[#ff9f43]">
          فيه {resets} طلب استعادة كلمة مرور. المستخدم يفتح «استعادة كلمة المرور» ويبعت طلب، وانت بتبعتله رابط من صفحة المستخدمين.
        </div>
      )}
      <div className="card mt-6 p-5">
        <h2 className="font-display text-base font-bold">الأكثر مشاهدة</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {top.map((e) => (
            <li key={e.id} className="flex items-center justify-between border-b border-[#2c3038] pb-2 last:border-0">
              <Link href={`/exercises/${e.slug}`} className="hover:text-[#39d98a]">{e.nameAr}</Link>
              <span className="text-xs text-[#6b7280]">{e.views}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[["exercises","التمارين"],["diets","الأنظمة الغذائية"],["articles","المقالات"],["videos","الفيديوهات"],["programs","الجداول"],["users","المستخدمون"]].map(([k, label]) => (
          <Link key={k} href={`/admin/${k}`} className="card card-hover flex items-center justify-between p-4 text-sm">
            <span>إدارة {label}</span>
            <span className="text-[#39d98a]">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
