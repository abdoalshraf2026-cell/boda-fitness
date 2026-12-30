import { prisma } from "@/lib/db";
import { getLang, t } from "@/lib/i18n";
import { VideoCard, Breadcrumb } from "@/components/site";
export const dynamic = "force-dynamic";
export const metadata = { title: "مكتبة الفيديوهات" };
export default async function VideosPage() {
  const lang = await getLang();
  const videos = await prisma.video.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } });
  const cats = [...new Set(videos.map((v) => v.category))];
  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ href: "/", label: t.nav.home[lang] }, { label: t.nav.videos[lang] }]} />
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.nav.videos[lang]}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9aa3af]">
        {lang === "ar" ? "فيديوهات المنصة نفسها — تمارين، إحماء، تمدد، وتغذية." : "Our own videos: exercises, warm-up, stretching and nutrition."}
      </p>
      {videos.length === 0 ? (
        <div className="card mt-8 p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-[#39d98a]/10 p-3 text-[#39d98a]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </div>
            <div>
              <h2 className="font-display text-base font-bold">{lang === "ar" ? "المكتبة جاهزة وفاضية بصراحة" : "The library is ready and honestly empty"}</h2>
              <p className="mt-2 max-w-xl text-sm leading-7 text-[#9aa3af]">{t.misc.noVideos[lang]}</p>
              {cats.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{cats.map((c) => <span key={c} className="chip">{c}</span>)}</div>}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.map((v) => <VideoCard key={v.id} v={v} lang={lang} />)}</div>
      )}
    </div>
  );
}
