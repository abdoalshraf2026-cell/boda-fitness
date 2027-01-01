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

/** "3" -> 3, "3-4" -> 3, "4 × 12" -> 4, "" -> 1. Never returns 0. */
export function setCount(sets: string | number | null | undefined): number {
  if (typeof sets === "number" && Number.isFinite(sets)) return Math.max(1, Math.min(20, Math.round(sets)));
  const m = String(sets ?? "").match(/\d+/);
  if (!m) return 1;
  return Math.max(1, Math.min(20, Number(m[0])));
}

/** Empty progress matrix for a list of exercises: one false per set. */
export function emptyProgress(exercises: SessionExercise[]): boolean[][] {
  return exercises.map((e) => Array.from({ length: setCount(e.sets) }, () => false));
}

/**
 * Coerce stored progress (JSON from the database or a request body) into a
 * matrix that matches the exercise list: same length, same row widths.
 */
export function normalizeProgress(raw: unknown, exercises: SessionExercise[]): boolean[][] {
  const rows = Array.isArray(raw) ? raw : [];
  return exercises.map((e, i) => {
    const want = setCount(e.sets);
    const row = Array.isArray(rows[i]) ? (rows[i] as unknown[]) : [];
    return Array.from({ length: want }, (_, j) => row[j] === true);
  });
}

export function countDone(progress: boolean[][]): number {
  return progress.reduce((sum, row) => sum + row.filter(Boolean).length, 0);
}

export function countTotal(exercises: SessionExercise[]): number {
  return exercises.reduce((sum, e) => sum + setCount(e.sets), 0);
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
