import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { getLang, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/session";
import { Logo, } from "@/components/site";
import { LangToggle, ThemeToggle, MobileMenu, BackToTop, InstallPWA } from "@/components/client";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-body", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "BODA FITNESS — Train Smart. Live Healthy.", template: "%s | BODA FITNESS" },
  description:
    "منصة BODA FITNESS للتمارين واللياقة والتغذية: مكتبة تمارين مشروحة، أنظمة غذائية متوازنة، وجداول تدريب للمنزل والجيم.",
  manifest: "/manifest.webmanifest",
  applicationName: "BODA FITNESS",
  themeColor: "#101114",
  appleWebApp: { capable: true, title: "BODA FITNESS", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
  openGraph: { title: "BODA FITNESS", description: "Train Smart. Live Healthy.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#101114", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const user = await getCurrentUser();
  const nav = [
    { href: "/exercises", label: t.nav.exercises[lang] },
    { href: "/home-workouts", label: t.nav.homeWorkouts[lang] },
    { href: "/gym", label: t.nav.gym[lang] },
    { href: "/cardio", label: t.nav.cardio[lang] },
    { href: "/fat-loss", label: lang === "ar" ? "التخسيس واللياقة" : "Fat loss" },
    { href: "/diets", label: t.nav.diets[lang] },
    { href: "/programs", label: t.nav.programs[lang] },
    { href: "/videos", label: t.nav.videos[lang] },
    { href: "/library", label: lang === "ar" ? "مكتبة الصور" : "Image library" },
    { href: "/articles", label: t.nav.articles[lang] },
  ];

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${cairo.variable} ${inter.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-40 border-b border-[#2c3038]/80 bg-[#101114]/85 backdrop-blur-xl">
          <div className="container-x relative flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Logo lang={lang} />
              <nav className="hidden items-center gap-1 lg:flex">
                {nav.slice(0, 6).map((i) => (
                  <Link key={i.href} href={i.href} className="rounded-full px-3 py-2 text-[13px] font-medium text-[#c7ccd4] transition hover:bg-[#202329] hover:text-white">
                    {i.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/search" className="rounded-full border border-[#2c3038] p-2 text-[#c7ccd4] hover:text-white" aria-label={t.nav.search[lang]}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </Link>
              <InstallPWA label={t.misc.install[lang]} />
              <ThemeToggle />
              <LangToggle lang={lang} />
              {user ? (
                <Link href={user.role === "ADMIN" ? "/admin" : "/dashboard"} className="btn-primary !px-4 !py-2 text-xs">
                  {user.role === "ADMIN" ? t.nav.admin[lang] : t.nav.dashboard[lang]}
                </Link>
              ) : (
                <Link href="/login" className="btn-primary !px-4 !py-2 text-xs">{t.nav.login[lang]}</Link>
              )}
              <MobileMenu items={[...nav, { href: "/articles", label: t.nav.articles[lang] }, { href: "/about", label: lang === "ar" ? "من نحن" : "About" }]} />
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-24 border-t border-[#2c3038] bg-[#0c0d10]">
          <div className="container-x grid gap-10 py-14 md:grid-cols-4">
            <div>
              <Logo lang={lang} />
              <p className="mt-3 max-w-xs text-xs leading-6 text-[#9aa3af]">{t.tagline[lang]} — {lang === "ar" ? "منصة تجمع الرياضة والتغذية والتعلم في مكان واحد." : "One platform for training, nutrition and learning."}</p>
            </div>
            <div>
              <h4 className="label mb-3">{t.nav.exercises[lang]}</h4>
              <ul className="space-y-2 text-xs text-[#9aa3af]">
                <li><Link href="/exercises" className="hover:text-white">{t.ex.library[lang]}</Link></li>
                <li><Link href="/home-workouts" className="hover:text-white">{t.nav.homeWorkouts[lang]}</Link></li>
                <li><Link href="/gym" className="hover:text-white">{t.nav.gym[lang]}</Link></li>
                <li><Link href="/cardio" className="hover:text-white">{t.nav.cardio[lang]}</Link></li>
                <li><Link href="/programs" className="hover:text-white">{t.nav.programs[lang]}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="label mb-3">{t.nav.diets[lang]}</h4>
              <ul className="space-y-2 text-xs text-[#9aa3af]">
                <li><Link href="/diets" className="hover:text-white">{t.nav.diets[lang]}</Link></li>
                <li><Link href="/for-men" className="hover:text-white">{t.nav.men[lang]}</Link></li>
                <li><Link href="/for-women" className="hover:text-white">{t.nav.women[lang]}</Link></li>
                <li><Link href="/articles" className="hover:text-white">{t.nav.articles[lang]}</Link></li>
                <li><Link href="/videos" className="hover:text-white">{t.nav.videos[lang]}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="label mb-3">{lang === "ar" ? "المنصة" : "Platform"}</h4>
              <ul className="space-y-2 text-xs text-[#9aa3af]">
                <li><Link href="/about" className="hover:text-white">{lang === "ar" ? "من نحن" : "About"}</Link></li>
                <li><Link href="/contact" className="hover:text-white">{lang === "ar" ? "اتصل بنا" : "Contact"}</Link></li>
                <li><Link href="/faq" className="hover:text-white">{lang === "ar" ? "الأسئلة الشائعة" : "FAQ"}</Link></li>
                <li><Link href="/coaches" className="hover:text-white">{lang === "ar" ? "المدربون والمختصون" : "Coaches"}</Link></li>
                <li><Link href="/sources" className="hover:text-white">{lang === "ar" ? "المصادر والمراجع" : "Sources"}</Link></li>
                <li><Link href="/privacy" className="hover:text-white">{lang === "ar" ? "سياسة الخصوصية" : "Privacy"}</Link></li>
                <li><Link href="/terms" className="hover:text-white">{lang === "ar" ? "شروط الاستخدام" : "Terms"}</Link></li>
                <li><Link href="/disclaimer" className="hover:text-white">{t.misc.disclaimerTitle[lang]}</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#2c3038] py-5">
            <div className="container-x flex flex-col items-center justify-between gap-2 text-[11px] text-[#6b7280] sm:flex-row">
              <span>© {new Date().getFullYear()} BODA FITNESS. {lang === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}</span>
              <span>{lang === "ar" ? "المحتوى تعليمي ولا يغني عن استشارة مختص." : "Educational content, not a substitute for professional advice."}</span>
            </div>
          </div>
        </footer>
        <BackToTop />
      </body>
    </html>
  );
}
