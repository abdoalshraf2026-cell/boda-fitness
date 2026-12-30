import Link from "next/link";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { ExerciseCard, DietCard, ProgramCard, ArticleCard, SectionHead, StatTile } from "@/components/site";

export const dynamic = "force-dynamic";

function hasImg(p: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", p));
  } catch {
    return false;
  }
}

export default async function HomePage() {
  const lang = await getLang();
  const [exercises, diets, programs, articles, counts] = await Promise.all([
    prisma.exercise.findMany({ where: { published: true }, orderBy: { views: "desc" }, take: 6 }),
    prisma.dietPlan.findMany({ where: { published: true }, take: 3, include: { meals: true } }),
    prisma.program.findMany({ where: { published: true }, take: 3 }),
    prisma.article.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    Promise.all([prisma.exercise.count(), prisma.dietPlan.count(), prisma.program.count(), prisma.article.count()]),
  ]);
  const homeEx = await prisma.exercise.findMany({ where: { published: true, place: { in: ["home", "both"] } }, take: 3 });
  const gymEx = await prisma.exercise.findMany({ where: { published: true, place: { in: ["gym", "both"] } }, take: 3 });
  const heroSetting = await prisma.setting.findUnique({ where: { key: "cover.hero" } }).catch(() => null);
  const hero = heroSetting?.value || (hasImg("img/hero.jpg") ? "/img/hero.jpg" : null);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="container-x relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative z-10">
            <span className="chip mb-5 border-[#39d98a]/40 text-[#39d98a]">● {t.tagline[lang]}</span>
            <h1 className="font-display text-4xl font-extrabold leading-[1.15] sm:text-5xl lg:text-6xl">
              {t.home.heroTitle1[lang]}
              <br />
              <span className="text-[#39d98a]">{t.home.heroTitle2[lang]}</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#9aa3af] sm:text-base">{t.home.heroSub[lang]}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary">{t.cta.start[lang]}</Link>
              <Link href="/exercises" className="btn-secondary">{t.cta.explore[lang]}</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-wider text-[#6b7280]">
              <span>✓ {lang === "ar" ? "شرح كامل لكل تمرين" : "Full guide per exercise"}</span>
              <span>✓ {lang === "ar" ? "بدون وعود وهمية" : "No false promises"}</span>
              <span>✓ {lang === "ar" ? "منزل وجيم" : "Home & gym"}</span>
            </div>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute -inset-10 rounded-full bg-[#39d98a]/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-[#2c3038] bg-[#191b20]">
              {hero ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hero} alt="Athlete training" className="h-[380px] w-full object-cover sm:h-[460px]" />
              ) : (
                <div className="flex h-[380px] flex-col items-center justify-center sm:h-[460px]">
                  <span className="font-display text-6xl font-extrabold text-[#39d98a]/70">B</span>
                  <span className="mt-3 text-[11px] uppercase tracking-[0.3em] text-[#6b7280]">BODA FITNESS</span>
                </div>
              )}
              <div className="absolute bottom-4 start-4 end-4 rounded-2xl border border-[#2c3038] bg-[#101114]/80 p-4 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#9aa3af]">{lang === "ar" ? "تحدي اليوم" : "Daily challenge"}</div>
                    <div className="mt-1 font-display text-sm font-bold">{lang === "ar" ? "20 دقيقة تمرين مقاومة" : "20 min resistance"}</div>
                  </div>
                  <Link href="/programs" className="btn-primary !px-4 !py-2 text-xs">{t.cta.start[lang]}</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-x">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile value={`${counts[0]}`} label={t.home.exercises[lang]} accent />
          <StatTile value={`${counts[1]}`} label={t.home.diets[lang]} />
          <StatTile value={`${counts[2]}`} label={t.home.programs[lang]} />
          <StatTile value={`${counts[3]}`} label={t.home.articles[lang]} />
        </div>
      </section>

      <section className="container-x mt-16">
        <SectionHead title={t.home.mostViewed[lang]} sub={t.ex.librarySub[lang]} href="/exercises" lang={lang} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((e: any) => (
            <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <SectionHead title={t.home.nutrition[lang]} sub={t.diet.note[lang]} href="/diets" lang={lang} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {diets.map((d: any) => (
            <DietCard key={d.id} d={d} lang={lang} />
          ))}
        </div>
      </section>

      <section className="container-x mt-16 grid gap-8 lg:grid-cols-2">
        <div>
          <SectionHead title={t.home.homeSection[lang]} href="/home-workouts" lang={lang} />
          <div className="grid gap-4 sm:grid-cols-2">
            {homeEx.map((e: any) => (
              <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />
            ))}
          </div>
        </div>
        <div>
          <SectionHead title={t.home.gymSection[lang]} href="/gym" lang={lang} />
          <div className="grid gap-4 sm:grid-cols-2">
            {gymEx.map((e: any) => (
              <ExerciseCard key={e.id} e={e} lang={lang} image={e.imageUrl} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mt-16">
        <SectionHead title={t.nav.programs[lang]} href="/programs" lang={lang} />
        <div className="grid gap-4 sm:grid-cols-3">
          {programs.map((p: any) => (
            <ProgramCard key={p.id} p={p} lang={lang} />
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <SectionHead title={t.home.tips[lang]} href="/articles" lang={lang} />
        <div className="grid gap-4 sm:grid-cols-3">
          {articles.map((a: any) => (
            <ArticleCard key={a.id} a={a} lang={lang} />
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-[#39d98a]/10 blur-3xl" />
          <div className="relative grid gap-6 sm:grid-cols-[1.2fr_0.8fr] sm:items-center">
            <div>
              <h2 className="section-title">{lang === "ar" ? "جاهز تبدأ؟ اعمل حسابك وابدأ من مستواك" : "Ready? Create your account and start at your level"}</h2>
              <p className="mt-2 max-w-lg text-sm leading-7 text-[#9aa3af]">
                {lang === "ar"
                  ? "لما تعمل حساب، بنسألك عن مستواك وأيامك المتاحة ومكان تمرينك، وبنعرض لك المحتوى المناسب — بدون مقارنة أجسام أو أرقام وزن."
                  : "Signing up asks about your level, available days and where you train, then shows content that fits. No body comparison, no weight numbers."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 sm:justify-end">
              <Link href="/register" className="btn-primary">{t.cta.start[lang]}</Link>
              <Link href="/diets" className="btn-secondary">{t.nav.diets[lang]}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-16">
        <SectionHead title={t.home.testimonials[lang]} lang={lang} />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { ar: "الشرح المكتوب لكل تمرين خلاني أفهم الحركة قبل ما أزوّد الوزن.", en: "The written guide for each exercise helped me understand the movement before adding weight." },
            { ar: "أول مرة أشوف أنظمة غذائية من غير تجويع ولا وعود سريعة.", en: "First time I see nutrition plans with no starvation and no fast-result promises." },
            { ar: "الجدول بيتظبط على أيامي، ومفيش أيام راحة ناقصة.", en: "The program fits my days and rest days are never skipped." },
          ].map((q, i) => (
            <div key={i} className="card p-5">
              <p className="text-sm leading-7 text-[#c7ccd4]">“{lang === "ar" ? q.ar : q.en}”</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-[#39d98a]/20" />
                <div className="text-[11px] text-[#9aa3af]">{lang === "ar" ? "عضو في المنصة" : "Member"}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
