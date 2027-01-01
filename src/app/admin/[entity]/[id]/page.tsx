import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getEntity } from "@/lib/admin-config";
import { AdminForm } from "./form";
import { ExerciseMedia } from "./exercise-media";
import { AdminPasswordForm } from "./password-form";

export const dynamic = "force-dynamic";

export default async function AdminEdit({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity: key, id } = await params;
  const entity = getEntity(key);
  if (!entity) notFound();
  const row = id === "new" ? null : await (prisma as any)[entity.model].findUnique({ where: { id } });
  const mediaRow =
    key === "exercises" && id !== "new"
      ? await prisma.exercise.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } } } })
      : null;
  if (id !== "new" && !row) notFound();
  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold">{id === "new" ? `إضافة ${entity.labelAr}` : `تعديل ${entity.labelAr}`}</h1>
      <AdminForm entityKey={key} id={id} initial={row ? JSON.parse(JSON.stringify(row)) : null} fields={entity.fields as any} />
      {key === "users" && id !== "new" && <AdminPasswordForm userId={id} email={row?.email} />}
      {key === "exercises" && id !== "new" && mediaRow && (
        <ExerciseMedia exerciseId={id} images={JSON.parse(JSON.stringify(mediaRow.images))} videoUrl={mediaRow.videoUrl} />
      )}
    </div>
  );
}
