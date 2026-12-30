import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getEntity } from "@/lib/admin-config";

export const dynamic = "force-dynamic";

export default async function AdminList({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: key } = await params;
  const entity = getEntity(key);
  if (!entity) notFound();
  const rows = await (prisma as any)[entity.model].findMany({ orderBy: { [entity.orderBy || "createdAt"]: "desc" }, take: 200 });
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">{entity.labelAr}</h1>
        <Link href={`/admin/${key}/new`} className="btn-primary !px-4 !py-2 text-xs">إضافة جديد</Link>
      </div>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-[#2c3038] text-[11px] uppercase tracking-wider text-[#6b7280]">
              {entity.listFields.map((f) => <th key={f} className="px-4 py-3 text-start font-medium">{f}</th>)}
              <th className="px-4 py-3 text-start font-medium">—</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r: any) => (
              <tr key={r.id} className="border-b border-[#2c3038]/60 last:border-0">
                {entity.listFields.map((f) => (
                  <td key={f} className="px-4 py-3 text-[#c7ccd4]">
                    {typeof r[f] === "boolean" ? (r[f] ? "✓" : "—") : String(r[f] ?? "—").slice(0, 70)}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <Link href={`/admin/${key}/${r.id}`} className="text-xs font-semibold text-[#39d98a]">تعديل</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-6 text-sm text-[#9aa3af]">لا يوجد عناصر بعد.</div>}
      </div>
    </div>
  );
}
