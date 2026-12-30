import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const AR: Record<string, string> = {
  chest: "الصدر", back: "الظهر", shoulders: "الأكتاف", arms: "الذراع", legs: "الأرجل", abs: "البطن",
  cardio: "الكارديو", fullbody: "جسم كامل", mobility: "الحركة والمرونة",
  beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم",
  barbell: "بار", dumbbell: "دمبل", machine: "جهاز", cable: "كابل", bodyweight: "وزن الجسم",
};
const ar = (k: string) => AR[k] ?? k;

export default async function PosterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await prisma.exercise.findUnique({ where: { slug }, include: { images: true } });
  if (!e) notFound();
  const img = (kind: string, angle: string | null, athlete = "male") =>
    e.images.find((i) => i.kind === kind && i.angle === angle && i.athlete === athlete)?.url ||
    e.images.find((i) => i.kind === kind)?.url ||
    null;
  const hero = img("start", "side") || e.imageUrl;
  const anatomy = img("anatomy", null);
  const steps = e.stepsAr.slice(0, 4);
  const mistakes = e.mistakesAr.slice(0, 3);
  const alts = e.alternativesAr.slice(0, 3);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#101114", color: "#fff", overflow: "hidden" }}>
      <div style={{ width: 1080, height: 1350, margin: 0, padding: 0, display: "flex", flexDirection: "column", fontFamily: "Cairo, system-ui, sans-serif", direction: "rtl", background: "radial-gradient(900px 420px at 80% -10%, rgba(57,217,138,0.18), transparent 60%), #101114" }}>
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 40px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="52" height="52" viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="11" fill="#39D98A" /><path d="M12 12h9a5 5 0 0 1 0 10h-9z" fill="#0b0c0e" /><path d="M12 22h10a5 5 0 0 1 0 10H12z" fill="#0b0c0e" opacity="0.75" /></svg>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 0.5 }}>BODA <span style={{ color: "#39D98A" }}>FITNESS</span></div>
              <div style={{ fontSize: 12, color: "#9aa3af", letterSpacing: 3, textTransform: "uppercase" }}>Train Smart. Live Healthy.</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: "#39D98A", border: "1px solid rgba(57,217,138,0.5)", borderRadius: 999, padding: "6px 14px" }}>
            {ar(e.group)} · {ar(e.level)}
          </div>
        </div>

        {/* title */}
        <div style={{ padding: "0 40px 10px" }}>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.12 }}>{e.nameAr}</div>
          <div style={{ fontSize: 22, color: "#9aa3af", marginTop: 4, direction: "ltr", textAlign: "right" }}>{e.nameEn}</div>
        </div>

        {/* hero photo */}
        <div style={{ padding: "0 40px" }}>
          <div style={{ position: "relative", width: "100%", height: 400, borderRadius: 22, overflow: "hidden", border: "1px solid #2c3038", background: "#15171b" }}>
            {hero ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
            <div style={{ position: "absolute", top: 14, right: 14, background: "rgba(16,17,20,0.85)", border: "1px solid #2c3038", borderRadius: 999, padding: "6px 14px", fontSize: 13, color: "#39D98A" }}>
              وضعية البداية · جانبي
            </div>
          </div>
        </div>

        {/* meta row */}
        <div style={{ display: "flex", gap: 16, padding: "18px 40px 0" }}>
          <div style={{ width: 180, height: 180, borderRadius: 16, overflow: "hidden", border: "1px solid #2c3038", background: "#15171b", flexShrink: 0 }}>
            {anatomy ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={anatomy} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              ["المستوى", ar(e.level)],
              ["الأدوات", ar(e.equipment)],
              ["مجموعات × تكرارات", e.setsReps],
              ["الراحة", `${e.restSeconds} ثانية`],
              ["العضلات", e.musclesAr.slice(0, 3).join(" · ")],
              ["المكان", e.place === "home" ? "المنزل" : e.place === "gym" ? "الجيم" : "المنزل والجيم"],
            ].map(([k, v], i) => (
              <div key={i} style={{ background: "#191b20", border: "1px solid #2c3038", borderRadius: 14, padding: "10px 14px" }}>
                <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 1 }}>{k}</div>
                <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* steps */}
        <div style={{ padding: "16px 40px 0" }}>
          <div style={{ fontSize: 13, color: "#39D98A", letterSpacing: 2, marginBottom: 8 }}>خطوات الأداء</div>
          <div style={{ display: "grid", gap: 8 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: "#191b20", border: "1px solid #2c3038", borderRadius: 14, padding: "8px 12px" }}>
                <div style={{ width: 28, height: 30, borderRadius: 999, background: "#39D98A", color: "#0b0c0e", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ fontSize: 15, lineHeight: 1.45 }}>{s}</div>
              </div>
            ))}
          </div>
        </div>

        {/* mistakes + alternatives */}
        <div style={{ display: "flex", gap: 16, padding: "12px 40px 0", flex: 1 }}>
          <div style={{ flex: 1, background: "#191b20", border: "1px solid rgba(255,159,67,0.35)", borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 12, color: "#FF9F43", letterSpacing: 2, marginBottom: 6 }}>أخطاء شائعة</div>
            {mistakes.map((m, i) => (
              <div key={i} style={{ fontSize: 13, lineHeight: 1.55, color: "#c7ccd4", display: "flex", gap: 6 }}><span style={{ color: "#FF9F43" }}>•</span>{m}</div>
            ))}
          </div>
          <div style={{ flex: 1, background: "#191b20", border: "1px solid #2c3038", borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 12, color: "#39D98A", letterSpacing: 2, marginBottom: 6 }}>بدائل التمرين</div>
            {alts.map((m, i) => (
              <div key={i} style={{ fontSize: 13, lineHeight: 1.55, color: "#c7ccd4", display: "flex", gap: 6 }}><span style={{ color: "#39D98A" }}>•</span>{m}</div>
            ))}
          </div>
        </div>

        {/* footer */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 40px 16px", borderTop: "1px solid #2c3038", marginTop: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#9aa3af" }}>
            <span style={{ border: "1px solid #2c3038", borderRadius: 999, padding: "5px 12px" }}>مناسب للرجال والبنات</span>
            <span style={{ border: "1px solid #2c3038", borderRadius: 999, padding: "5px 12px" }}>كل المستويات</span>
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>boda-fitness.vercel.app · محتوى تعليمي</div>
        </div>
      </div>
    </div>
  );
}
