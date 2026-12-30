import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";


export function ExercisePlaceholder({
  name,
  group,
  className = "",
}: {
  name: string;
  group: string;
  className?: string;
}) {
  const initial = (name || "B").trim().charAt(0);
  return (
    <div className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#15171b] ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,rgba(57,217,138,0.16),transparent_60%)]" />
      <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.10)_1px,transparent_1px)] [background-size:26px_26px]" />
      <span className="relative font-display text-4xl font-extrabold text-[#39d98a]/70">{initial}</span>
      <span className="relative mt-2 max-w-[80%] truncate px-2 text-center text-[11px] font-semibold text-white/80">{name}</span>
      <span className="relative mt-1 text-[9px] uppercase tracking-[0.2em] text-[#6b7280]">{group}</span>
    </div>
  );
}

export function Logo({ lang }: { lang: Lang }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="11" fill="#39D98A" />
        <path d="M12 12h9a5 5 0 0 1 0 10h-9z" fill="#0b0c0e" />
        <path d="M12 22h10a5 5 0 0 1 0 10H12z" fill="#0b0c0e" opacity="0.75" />
      </svg>
      <span className="font-display text-[15px] font-extrabold tracking-tight">
        BODA <span className="text-[#39d98a]">FITNESS</span>
      </span>
    </Link>
  );
}

export function SectionHead({ title, sub, href, lang }: { title: string; sub?: string; href?: string; lang: Lang }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="mt-1.5 max-w-2xl text-sm text-[#9aa3af]">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="hidden shrink-0 text-sm font-semibold text-[#39d98a] hover:underline sm:block">
          {t.cta.viewAll[lang]}
        </Link>
      )}
    </div>
  );
}

export function ExerciseCard({ e, lang, image }: { e: any; lang: Lang; image?: string | null }) {
  return (
    <Link href={`/exercises/${e.slug}`} className="card card-hover group overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#15171b]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={lang === "ar" ? e.nameAr : e.nameEn} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" loading="lazy" />
        ) : (
          <ExercisePlaceholder name={lang === "ar" ? e.nameAr : e.nameEn} group={e.group} />
        )}
        <span className="absolute start-3 top-3 rounded-full bg-[#101114]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#39d98a] backdrop-blur">
          {e.group}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-[15px] font-bold">{lang === "ar" ? e.nameAr : e.nameEn}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9aa3af]">
          <span>{lang === "ar" ? e.nameEn : e.nameAr}</span>
          <span className="text-[#39d98a]">{e.level}</span>
          <span>{e.place === "home" ? t.ex.home[lang] : e.place === "gym" ? t.ex.gymPlace[lang] : t.ex.both[lang]}</span>
        </div>
      </div>
    </Link>
  );
}

export function DietCard({ d, lang }: { d: any; lang: Lang }) {
  const total = (d.meals || []).reduce((a: number, m: any) => a + (m.kcal || 0), 0);
  return (
    <Link href={`/diets/${d.slug}`} className="card card-hover group overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#15171b]">
        {d.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.imageUrl} alt={lang === "ar" ? d.nameAr : d.nameEn} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" loading="lazy" />
        ) : (
          <MacroArt seed={d.slug} />
        )}
        <span className="absolute end-3 top-3 rounded-full bg-[#ff9f43] px-2.5 py-1 text-[10px] font-bold text-[#1a1206]">
          {total ? `${total} ${lang === "ar" ? "سعرة/يوم" : "kcal/day"}` : `${d.meals?.length ?? 0} ${t.diet.meals[lang]}`}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-[15px] font-bold">{lang === "ar" ? d.nameAr : d.nameEn}</h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[#9aa3af]">{lang === "ar" ? d.goalAr : d.goalEn}</p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#6b7280]">
          {total ? <span className="text-[#39d98a]">{total} kcal</span> : null}
          <span>{(d.meals || []).length} {t.diet.meals[lang]}</span>
          <span>{d.budget === "low" ? (lang === "ar" ? "اقتصادي" : "budget") : (lang === "ar" ? "متوسط" : "mid-range")}</span>
        </div>
      </div>
    </Link>
  );
}

export function MacroArt({ seed }: { seed: string }) {
  const n = seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const hue = 140 + (n % 40);
  return (
    <svg viewBox="0 0 160 100" className="h-full w-full" aria-hidden="true">
      <rect width="160" height="100" fill="#15171b" />
      <circle cx="52" cy="50" r="26" fill="none" stroke="#2c3038" strokeWidth="10" />
      <circle cx="52" cy="50" r="26" fill="none" stroke={`hsl(${hue} 70% 55%)`} strokeWidth="10" strokeDasharray="110 200" strokeLinecap="round" transform="rotate(-90 52 50)" />
      <circle cx="52" cy="50" r="26" fill="none" stroke="#ff9f43" strokeWidth="10" strokeDasharray="40 200" strokeDashoffset="-112" strokeLinecap="round" transform="rotate(-90 52 50)" />
      <g stroke="#2c3038" strokeWidth="6" strokeLinecap="round">
        <line x1="100" y1="34" x2="140" y2="34" /><line x1="100" y1="52" x2="132" y2="52" /><line x1="100" y1="70" x2="124" y2="70" />
      </g>
    </svg>
  );
}

export function ProgramCard({ p, lang }: { p: any; lang: Lang }) {
  return (
    <Link href={`/programs/${p.slug}`} className="card card-hover flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between">
          <span className="label">{p.level}</span>
          <span className="rounded-full bg-[#39d98a]/10 px-2.5 py-1 text-[10px] font-bold text-[#39d98a]">
            {p.daysPerWeek} {lang === "ar" ? "أيام" : "days"}
          </span>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold">{lang === "ar" ? p.nameAr : p.nameEn}</h3>
        <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#9aa3af]">{lang === "ar" ? p.descriptionAr : p.descriptionEn}</p>
      </div>
      <span className="mt-4 text-xs font-semibold text-[#39d98a]">{t.cta.openProgram[lang]} →</span>
    </Link>
  );
}

export function ArticleCard({ a, lang }: { a: any; lang: Lang }) {
  return (
    <Link href={`/articles/${a.slug}`} className="card card-hover p-5">
      <span className="label">{a.category}</span>
      <h3 className="mt-2 font-display text-base font-bold leading-7">{lang === "ar" ? a.titleAr : a.titleEn}</h3>
      <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#9aa3af]">{lang === "ar" ? a.excerptAr : a.excerptEn}</p>
      <span className="mt-3 inline-block text-xs text-[#39d98a]">{t.cta.readMore[lang]} →</span>
    </Link>
  );
}

export function VideoCard({ v, lang }: { v: any; lang: Lang }) {
  return (
    <div className="card overflow-hidden">
      <div className="relative aspect-video bg-[#15171b]">
        {v.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.posterUrl} alt={lang === "ar" ? v.titleAr : v.titleEn} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-[#39d98a]">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </div>
        )}
      </div>
      <div className="p-4">
        <span className="label">{v.category}</span>
        <h3 className="mt-1 font-display text-sm font-bold">{lang === "ar" ? v.titleAr : v.titleEn}</h3>
        <a href={v.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-[#39d98a]">
          {lang === "ar" ? "شاهد الفيديو" : "Watch video"} →
        </a>
      </div>
    </div>
  );
}

export function StatTile({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="card p-4">
      <div className={`font-display text-2xl font-extrabold ${accent ? "text-[#39d98a]" : ""}`}>{value}</div>
      <div className="mt-1 text-[11px] uppercase tracking-wider text-[#9aa3af]">{label}</div>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="card p-10 text-center text-sm text-[#9aa3af]">{text}</div>;
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#9aa3af]">
      {items.map((i, idx) => (
        <span key={idx} className="flex items-center gap-2">
          {i.href ? <Link href={i.href} className="hover:text-white">{i.label}</Link> : <span className="text-white">{i.label}</span>}
          {idx < items.length - 1 && <span className="opacity-50">/</span>}
        </span>
      ))}
    </nav>
  );
}
