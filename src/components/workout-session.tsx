"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { finishWorkoutAction, abandonWorkoutAction } from "@/app/workout/actions";
import { type SessionExercise, countDone, mmss, setCount } from "@/lib/workout";

type Props = {
  sessionId: string;
  lang: "ar" | "en";
  programName: string;
  dayLabel: string;
  dayTitle: string;
  programSlug: string;
  startedAtIso: string;
  totalSets: number;
  exercises: SessionExercise[];
  initialProgress: boolean[][];
};

export function WorkoutRunner({
  sessionId,
  lang,
  programName,
  dayLabel,
  dayTitle,
  programSlug,
  startedAtIso,
  totalSets,
  exercises,
  initialProgress,
}: Props) {
  const ar = lang === "ar";
  const [progress, setProgress] = useState<boolean[][]>(initialProgress);
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(() => Math.max(0, Math.round((Date.now() - new Date(startedAtIso).getTime()) / 1000)));
  const [rest, setRest] = useState<{ left: number; running: boolean; total: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = useRef(false);
  const startedMs = useMemo(() => new Date(startedAtIso).getTime(), [startedAtIso]);

  // Session clock, measured from the moment the session was created on the server,
  // so a reload shows the real elapsed time instead of restarting at zero.
  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.max(0, Math.round((Date.now() - startedMs) / 1000))), 1000);
    return () => clearInterval(t);
  }, [startedMs]);

  // Rest countdown.
  useEffect(() => {
    if (!rest || !rest.running) return;
    const t = setInterval(() => {
      setRest((r) => {
        if (!r || !r.running) return r;
        if (r.left <= 1) return { ...r, left: 0, running: false };
        return { ...r, left: r.left - 1 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [rest]);

  const done = countDone(progress);
  const ex = exercises[idx];

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    setSaving(true);
    try {
      await fetch(`/api/workout/${sessionId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ progress }),
        keepalive: true,
      });
      dirty.current = false;
    } catch {
      // keep dirty so the next change (or the finish step) retries
    } finally {
      setSaving(false);
    }
  }, [progress, sessionId]);

  // Save the checked sets to the server shortly after each change.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => void flush(), 700);
    return () => clearTimeout(t);
  }, [progress, flush]);

  // Last-chance save if the tab is closed or hidden mid-session.
  useEffect(() => {
    const onHide = () => {
      if (!dirty.current) return;
      navigator.sendBeacon?.(
        `/api/workout/${sessionId}`,
        new Blob([JSON.stringify({ progress })], { type: "application/json" }),
      );
      dirty.current = false;
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [progress, sessionId]);

  function toggleSet(i: number, s: number) {
    setProgress((prev) => {
      const next = prev.map((row, ri) => (ri === i ? row.map((v, si) => (si === s ? !v : v)) : row));
      dirty.current = true;
      const row = next[i];
      const wasChecked = prev[i]?.[s] === true;
      const nowChecked = row[s] === true;
      if (!wasChecked && nowChecked && !row.every(Boolean) && exercises[i].restSec > 0) {
        setRest({ left: exercises[i].restSec, running: true, total: exercises[i].restSec });
      }
      return next;
    });
  }

  async function onFinish() {
    if (finishing) return;
    setFinishing(true);
    dirty.current = true;
    await flush();
    formRef.current?.requestSubmit();
  }

  const progressPct = totalSets ? Math.round((done / totalSets) * 100) : 0;

  return (
    <div className="container-x max-w-3xl py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="label">{programName}</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            {dayLabel} — {dayTitle}
          </h1>
        </div>
        <div className="text-end">
          <div className="font-display text-2xl font-extrabold tabular-nums text-[#39d98a]">{mmss(elapsed)}</div>
          <p className="text-[11px] text-[#9aa3af]">{ar ? "وقت الجلسة" : "Session time"}</p>
        </div>
      </div>

      <div className="mt-5 card p-4">
        <div className="flex items-center justify-between text-xs text-[#9aa3af]">
          <span>
            {ar ? "المجموعات المكتملة" : "Sets done"} {done} / {totalSets}
          </span>
          <span>{saving ? (ar ? "بيتحفظ..." : "Saving...") : ar ? "محفوظ" : "Saved"}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#2c3038]">
          <div className="h-full rounded-full bg-[#39d98a] transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {exercises.map((e, i) => {
            const rowDone = progress[i]?.every(Boolean);
            return (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-7 w-7 rounded-lg text-[11px] font-bold transition ${
                  i === idx
                    ? "bg-[#39d98a] text-[#0b0c0e]"
                    : rowDone
                      ? "bg-[#39d98a]/20 text-[#39d98a]"
                      : "bg-[#202329] text-[#9aa3af] hover:text-white"
                }`}
                aria-label={`${ar ? "تمرين" : "Exercise"} ${i + 1}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {ex && (
        <div className="mt-4 card p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                {ar ? "تمرين" : "Exercise"} {idx + 1} / {exercises.length}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">{ar ? ex.nameAr : ex.nameEn}</h2>
              <p className="mt-1 text-xs text-[#9aa3af]">
                {setCount(ex.sets)} {ar ? "مجموعة" : "sets"} × {ex.reps} {ar ? "تكرار" : "reps"} · {ar ? "راحة" : "rest"} {ex.restSec}s
              </p>
            </div>
            {ex.slug && (
              <Link href={`/exercises/${ex.slug}`} className="btn-secondary !px-3 !py-2 text-[11px]">
                {ar ? "شرح التمرين" : "How to do it"}
              </Link>
            )}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {Array.from({ length: setCount(ex.sets) }).map((_, s) => {
              const checked = progress[idx]?.[s] === true;
              return (
                <button
                  key={s}
                  onClick={() => toggleSet(idx, s)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    checked
                      ? "border-[#39d98a] bg-[#39d98a]/10 text-[#39d98a]"
                      : "border-[#2c3038] bg-[#15171b] text-[#c7ccd4] hover:border-[#39d98a]/50"
                  }`}
                >
                  <span>
                    {ar ? "المجموعة" : "Set"} {s + 1} · {ex.reps}
                  </span>
                  <span className={`grid h-6 w-6 place-items-center rounded-md border ${checked ? "border-[#39d98a] bg-[#39d98a] text-[#0b0c0e]" : "border-[#3a3f48]"}`}>
                    {checked ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="m5 13 4 4L19 7" />
                      </svg>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          {rest && (
            <div className="mt-4 rounded-xl border border-[#2c3038] bg-[#15171b] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="label">{ar ? "راحة بين المجموعات" : "Rest"}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{mmss(rest.left)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    onClick={() => setRest((r) => (r ? { ...r, running: !r.running } : r))}
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    {rest.running ? (ar ? "إيقاف مؤقت" : "Pause") : ar ? "استئناف" : "Resume"}
                  </button>
                  <button
                    onClick={() => setRest((r) => (r ? { ...r, left: Math.min(r.total + 300, r.left + 15) } : r))}
                    className="btn-secondary !px-3 !py-2 text-xs"
                  >
                    +15s
                  </button>
                  <button onClick={() => setRest(null)} className="btn-ghost !px-3 !py-2 text-xs">
                    {ar ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#2c3038]">
                <div
                  className="h-full rounded-full bg-[#ff9f43] transition-all duration-1000"
                  style={{ width: `${rest.total ? (rest.left / rest.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="btn-secondary !px-4 !py-2.5 text-xs disabled:opacity-40"
          >
            {ar ? "السابق" : "Previous"}
          </button>
          <button
            onClick={() => setIdx((i) => Math.min(exercises.length - 1, i + 1))}
            disabled={idx >= exercises.length - 1}
            className="btn-secondary !px-4 !py-2.5 text-xs disabled:opacity-40"
          >
            {ar ? "التالي" : "Next"}
          </button>
        </div>
        <div className="flex gap-2">
          <form action={abandonWorkoutAction}>
            <input type="hidden" name="sessionId" value={sessionId} />
            <button className="btn-ghost !px-3 !py-2 text-xs text-[#9aa3af]">{ar ? "إلغاء الجلسة" : "Discard"}</button>
          </form>
          <form ref={formRef} action={finishWorkoutAction}>
            <input type="hidden" name="sessionId" value={sessionId} />
            <button type="button" onClick={onFinish} disabled={finishing} className="btn-primary !px-5 !py-2.5 text-xs">
              {finishing ? (ar ? "بيتسجل..." : "Saving...") : ar ? "خلّص التمرين وسجّله" : "Finish and log it"}
            </button>
          </form>
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] leading-6 text-[#6b7280]">
        {ar
          ? "الجلسة بتتحفظ تلقائيًا. لو قفلت الصفحة أو التليفون قفل الشاشة، ارجع لنفس اللينك وكمّل من نفس المكان."
          : "The session saves itself. Close the tab or lock the phone and come back to this link to continue where you stopped."}{" "}
        <Link href={`/programs/${programSlug}`} className="text-[#39d98a]">
          {ar ? "الرجوع للجدول" : "Back to program"}
        </Link>
      </p>
    </div>
  );
}
