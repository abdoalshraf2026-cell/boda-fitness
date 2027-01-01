// Where a student is inside the program they follow.
// `cursor` counts training days only, so rest days never consume a slot.

export type PlanDay = {
  id: string;
  dayIndex: number;
  titleAr: string;
  titleEn: string;
  isRest: boolean;
};

export function trainingDays<T extends { isRest: boolean }>(days: T[]): T[] {
  return days.filter((d) => !d.isRest);
}

/** The day the student is on right now. */
export function currentDay<T extends { isRest: boolean }>(cursor: number, days: T[]): T | null {
  const list = trainingDays(days);
  if (!list.length) return null;
  const i = Math.min(Math.max(cursor, 0), list.length - 1);
  return list[i];
}

/** The day after the current one, wrapping to the start at the end of the program. */
export function nextDay<T extends { isRest: boolean }>(cursor: number, days: T[]): T | null {
  const list = trainingDays(days);
  if (!list.length) return null;
  return list[(Math.min(Math.max(cursor, 0), list.length - 1) + 1) % list.length];
}

export function cursorAfter(cursor: number, days: { isRest: boolean }[]): number {
  const list = trainingDays(days);
  if (!list.length) return 0;
  return (Math.min(Math.max(cursor, 0), list.length - 1) + 1) % list.length;
}

export function positionLabel(cursor: number, days: { isRest: boolean }[]): { index: number; total: number } {
  const list = trainingDays(days);
  return { index: Math.min(Math.max(cursor, 0), Math.max(0, list.length - 1)) + 1, total: list.length };
}
