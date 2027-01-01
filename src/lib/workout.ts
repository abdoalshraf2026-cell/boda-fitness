// Shared helpers for the workout session feature.
// No "use server" here: both server actions and client components import this.

export type SessionExercise = {
  order: number;
  nameAr: string;
  nameEn: string;
  slug: string | null;
  sets: string;
  reps: string;
  restSec: number;
};

/** One set as the student actually did it: checked, with the load and reps used. */
export type SetLog = { done: boolean; w: number | null; r: number | null };

/** One row per exercise, one entry per set. */
export type Progress = SetLog[][];

/** "3" -> 3, "3-4" -> 3, "4 × 12" -> 4, "" -> 1. Never returns 0. */
export function setCount(sets: string | number | null | undefined): number {
  if (typeof sets === "number" && Number.isFinite(sets)) return Math.max(1, Math.min(20, Math.round(sets)));
  const m = String(sets ?? "").match(/\d+/);
  if (!m) return 1;
  return Math.max(1, Math.min(20, Number(m[0])));
}

/** Target reps as a number, used to prefill the reps field. */
export function repCount(reps: string | number | null | undefined): number | null {
  const m = String(reps ?? "").match(/\d+/);
  return m ? Number(m[0]) : null;
}

export function emptyProgress(exercises: SessionExercise[]): Progress {
  return exercises.map((e) => Array.from({ length: setCount(e.sets) }, () => ({ done: false, w: null, r: null })));
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(Math.min(2000, n) * 10) / 10;
}

/**
 * Coerce stored or posted progress into a matrix that matches the exercise list.
 * Accepts the older shape (bare booleans) so a session saved before load logging
 * existed still opens.
 */
export function normalizeProgress(raw: unknown, exercises: SessionExercise[]): Progress {
  const rows = Array.isArray(raw) ? raw : [];
  return exercises.map((e, i) => {
    const want = setCount(e.sets);
    const row = Array.isArray(rows[i]) ? (rows[i] as unknown[]) : [];
    return Array.from({ length: want }, (_, j) => {
      const cell = row[j];
      if (cell === true) return { done: true, w: null, r: null };
      if (cell && typeof cell === "object") {
        const c = cell as Record<string, unknown>;
        return { done: c.done === true, w: num(c.w), r: num(c.r) };
      }
      return { done: false, w: null, r: null };
    });
  });
}

export function countDone(progress: Progress): number {
  return progress.reduce((sum, row) => sum + row.filter((s) => s.done).length, 0);
}

export function countTotal(exercises: SessionExercise[]): number {
  return exercises.reduce((sum, e) => sum + setCount(e.sets), 0);
}

/** Total weight moved: the sum of weight × reps over the sets that were done. */
export function volumeKg(progress: Progress): number {
  return Math.round(
    progress.reduce((sum, row) => sum + row.reduce((s, set) => (set.done && set.w && set.r ? s + set.w * set.r : s), 0), 0),
  );
}

/** The heaviest set of the session, for a one-line summary. */
export function bestSet(progress: Progress): { w: number; r: number } | null {
  let best: { w: number; r: number } | null = null;
  for (const row of progress) {
    for (const set of row) {
      if (set.done && set.w && set.r && (!best || set.w > best.w)) best = { w: set.w, r: set.r };
    }
  }
  return best;
}

/** Minutes written to Activity: a finished session always counts at least one minute. */
export function minutesFromSeconds(seconds: number): number {
  const safe = Math.max(0, Math.min(6 * 60 * 60, Math.round(seconds)));
  return Math.max(1, Math.min(600, Math.round(safe / 60)));
}

export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
