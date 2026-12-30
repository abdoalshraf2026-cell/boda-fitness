"use client";
import { useState } from "react";
import { addExerciseImage, deleteExerciseImage, setExerciseVideo, setExerciseVideoUrl } from "@/app/admin/actions";
import { useRouter } from "next/navigation";

const KINDS = [
  { key: "start", ar: "وضعية البداية" },
  { key: "end", ar: "وضعية النهاية" },
  { key: "anatomy", ar: "تشريح العضلات" },
  { key: "extra", ar: "صورة إضافية" },
];

export function ExerciseMedia({ exerciseId, images, videoUrl }: { exerciseId: string; images: any[]; videoUrl: string | null }) {
  const [kind, setKind] = useState("start");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState(videoUrl || "");
  const router = useRouter();

  return (
    <div className="mt-8 space-y-4">
      <div className="card p-5">
        <h2 className="font-display text-base font-bold">صور التمرين</h2>
        <p className="mt-1 text-[11px] text-[#6b7280]">ارفع صورة البداية والنهاية وصورة تشريحية. كل صورة بتتحفظ كملف في قاعدة البيانات.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select value={kind} onChange={(e) => setKind(e.target.value)} className="input max-w-[200px] text-xs">
            {KINDS.map((k) => <option key={k.key} value={k.key}>{k.ar}</option>)}
          </select>
          <input
            type="file"
            accept="image/*"
            disabled={busy}
            className="text-xs"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              const fd = new FormData();
              fd.set("file", file);
              await addExerciseImage(exerciseId, kind, fd);
              setBusy(false);
              e.target.value = "";
              router.refresh();
            }}
          />
          {busy && <span className="text-xs text-[#39d98a]">جارٍ الرفع...</span>}
        </div>
        {images.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((im) => (
              <div key={im.id} className="overflow-hidden rounded-xl border border-[#2c3038]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.url} alt="" className="aspect-square w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-2 text-[10px]">
                  <span className="text-[#39d98a]">{im.kind}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteExerciseImage(im.id, exerciseId);
                      router.refresh();
                    }}
                    className="text-red-300"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#9aa3af]">لا صور مرفوعة بعد.</p>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-display text-base font-bold">فيديو التمرين</h2>
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://... رابط فيديو" className="input max-w-md text-xs" />
            <button
              type="button"
              className="btn-secondary !px-3 !py-2 text-xs"
              onClick={async () => {
                await setExerciseVideoUrl(exerciseId, url);
                router.refresh();
              }}
            >
              حفظ الرابط
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] text-[#6b7280]">أو ارفع ملف فيديو:</span>
            <input
              type="file"
              accept="video/*"
              className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBusy(true);
                const fd = new FormData();
                fd.set("file", file);
                await setExerciseVideo(exerciseId, fd);
                setBusy(false);
                e.target.value = "";
                router.refresh();
              }}
            />
          </div>
          {videoUrl && <p className="text-[11px] text-[#39d98a]">الفيديو الحالي: {videoUrl}</p>}
        </div>
      </div>
    </div>
  );
}
