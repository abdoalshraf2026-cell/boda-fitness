"use client";
import { useState } from "react";
import { saveEntity, uploadImage, deleteEntity } from "@/app/admin/actions";
import { useRouter } from "next/navigation";

export function AdminForm({ entityKey, id, initial, fields }: { entityKey: string; id: string; initial: any; fields: any[] }) {
  const [image, setImage] = useState<string>(initial?.imageUrl || initial?.posterUrl || "");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  return (
    <form
      action={async (fd) => {
        setBusy(true);
        if (image) {
          if (fields.some((f) => f.key === "imageUrl")) fd.set("imageUrl", image);
          if (fields.some((f) => f.key === "posterUrl")) fd.set("posterUrl", image);
        }
        await saveEntity(entityKey, id, fd);
        setBusy(false);
      }}
      className="mt-5 space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const val = initial?.[f.key];
          if (f.type === "image") {
            return (
              <div key={f.key} className="sm:col-span-2">
                <label className="label mb-1.5 block">{f.label}</label>
                <div className="flex flex-wrap items-center gap-3">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" className="h-20 w-28 rounded-lg border border-[#2c3038] object-cover" />
                  ) : (
                    <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed border-[#2c3038] text-[10px] text-[#6b7280]">لا صورة</div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="text-xs"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.set("file", file);
                      const res = await uploadImage(fd);
                      if (res?.url) setImage(res.url);
                    }}
                  />
                  <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="/img/... أو رابط" className="input max-w-xs text-xs" />
                </div>
              </div>
            );
          }
          if (f.type === "textarea" || f.type === "list") {
            const v = Array.isArray(val) ? val.join("\n") : val ?? "";
            return (
              <div key={f.key} className="sm:col-span-2">
                <label className="label mb-1.5 block">{f.label}</label>
                <textarea name={f.key} defaultValue={v} rows={f.type === "list" ? 4 : 5} className="input font-mono text-xs" />
                {f.help && <p className="mt-1 text-[10px] text-[#6b7280]">{f.help}</p>}
              </div>
            );
          }
          if (f.type === "select") {
            return (
              <div key={f.key}>
                <label className="label mb-1.5 block">{f.label}</label>
                <select name={f.key} defaultValue={val ?? f.options?.[0]} className="input">
                  {f.options.map((o: string) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            );
          }
          if (f.type === "bool") {
            return (
              <label key={f.key} className="flex items-center gap-2 pt-6 text-sm text-[#c7ccd4]">
                <input type="checkbox" name={f.key} defaultChecked={!!val} className="accent-[#39d98a]" /> {f.label}
              </label>
            );
          }
          return (
            <div key={f.key}>
              <label className="label mb-1.5 block">{f.label}</label>
              <input name={f.key} type={f.type === "number" ? "number" : "text"} defaultValue={val ?? ""} className="input" />
              {f.help && <p className="mt-1 text-[10px] text-[#6b7280]">{f.help}</p>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} className="btn-primary">{busy ? "..." : "حفظ"}</button>
        <button type="button" onClick={() => router.push(`/admin/${entityKey}`)} className="btn-secondary">رجوع</button>
        {id !== "new" && (
          <button
            type="button"
            onClick={async () => {
              if (!confirm("تأكيد الحذف؟")) return;
              await deleteEntity(entityKey, id);
              router.push(`/admin/${entityKey}`);
            }}
            className="btn text-red-300 hover:text-red-200"
          >
            حذف
          </button>
        )}
      </div>
    </form>
  );
}
