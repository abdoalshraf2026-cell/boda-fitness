import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ENTITIES } from "@/lib/admin-config";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="container-x grid gap-6 py-8 lg:grid-cols-[220px_1fr]">
      <aside className="card h-max p-3">
        <div className="px-2 pb-2 text-[11px] uppercase tracking-widest text-[#6b7280]">Admin</div>
        <nav className="grid gap-0.5 text-sm">
          <Link href="/admin" className="rounded-lg px-3 py-2 text-[#c7ccd4] hover:bg-[#202329] hover:text-white">نظرة عامة</Link>
          {ENTITIES.map((e) => (
            <Link key={e.key} href={`/admin/${e.key}`} className="rounded-lg px-3 py-2 text-[#c7ccd4] hover:bg-[#202329] hover:text-white">
              {e.labelAr}
            </Link>
          ))}
        </nav>
        <div className="mt-3 border-t border-[#2c3038] pt-2 text-[11px] text-[#6b7280]">
          مسجل كـ {user.email}
        </div>
      </aside>
      <div>{children}</div>
    </div>
  );
}
