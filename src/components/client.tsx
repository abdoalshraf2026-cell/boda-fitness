"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function LangToggle({ lang }: { lang: "ar" | "en" }) {
  const router = useRouter();
  const next = lang === "ar" ? "en" : "ar";
  return (
    <button
      onClick={() => {
        document.cookie = `bf_lang=${next}; path=/; max-age=31536000`;
        router.refresh();
      }}
      className="rounded-full border border-[#2c3038] px-3 py-1.5 text-xs font-semibold text-[#c7ccd4] transition hover:border-[#39d98a]/60 hover:text-white"
      aria-label="Switch language"
    >
      {lang === "ar" ? "EN" : "ع"}
    </button>
  );
}

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const v = localStorage.getItem("bf_theme") === "light";
    setLight(v);
    document.documentElement.classList.toggle("light", v);
  }, []);
  return (
    <button
      onClick={() => {
        const v = !light;
        setLight(v);
        localStorage.setItem("bf_theme", v ? "light" : "dark");
        document.documentElement.classList.toggle("light", v);
      }}
      className="rounded-full border border-[#2c3038] p-2 text-[#c7ccd4] transition hover:border-[#39d98a]/60 hover:text-white"
      aria-label="Toggle theme"
    >
      {light ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
      )}
    </button>
  );
}

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button onClick={() => setOpen((v) => !v)} className="rounded-full border border-[#2c3038] p-2" aria-label="Menu">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-[#2c3038] bg-[#15171b] p-4">
          <nav className="grid gap-1">
            {items.map((i) => (
              <a key={i.href} href={i.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-[#c7ccd4] hover:bg-[#202329] hover:text-white">
                {i.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-5 end-5 z-40 rounded-full bg-[#39d98a] p-3 text-[#0b0c0e] shadow-glow"
      aria-label="Back to top"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  );
}

export function InstallPWA({ label }: { label: string }) {
  const [prompt, setPrompt] = useState<any>(null);
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  if (!prompt) return null;
  return (
    <button
      onClick={async () => {
        prompt.prompt();
        await prompt.userChoice;
        setPrompt(null);
      }}
      className="hidden items-center gap-2 rounded-full border border-[#39d98a]/40 px-3 py-1.5 text-xs font-semibold text-[#39d98a] md:inline-flex"
    >
      {label}
    </button>
  );
}

export function FavoriteButton({
  kind,
  itemId,
  initial,
  labels,
  loggedIn,
}: {
  kind: string;
  itemId: string;
  initial: boolean;
  labels: { save: string; saved: string };
  loggedIn: boolean;
}) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <button
      disabled={busy}
      onClick={async () => {
        if (!loggedIn) {
          router.push("/login");
          return;
        }
        setBusy(true);
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind, itemId }),
        });
        if (res.ok) {
          const data = await res.json();
          setOn(!!data.saved);
        }
        setBusy(false);
      }}
      className={`btn ${on ? "bg-[#39d98a]/15 text-[#39d98a] border border-[#39d98a]/50" : "border border-[#2c3038] text-[#c7ccd4] hover:text-white"}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      {on ? labels.saved : labels.save}
    </button>
  );
}

export function Tabs({ tabs }: { tabs: { id: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div>
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setActive(t.id)} className={`chip whitespace-nowrap ${active === t.id ? "chip-active" : ""}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} className={active === t.id ? "block" : "hidden"}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
