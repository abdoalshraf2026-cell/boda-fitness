// The kinds of activity a student can log by hand, and how they read in the UI.
// "training" is what a finished workout session writes.

export const ACTIVITY_KINDS = [
  { key: "training", ar: "تمرين مقاومة", en: "Strength" },
  { key: "cardio", ar: "كارديو", en: "Cardio" },
  { key: "walk", ar: "مشي", en: "Walk" },
  { key: "stretch", ar: "تمدد وإطالة", en: "Stretching" },
  { key: "other", ar: "نشاط تاني", en: "Other" },
] as const;

export type ActivityKind = (typeof ACTIVITY_KINDS)[number]["key"];

export function isActivityKind(value: string): value is ActivityKind {
  return ACTIVITY_KINDS.some((k) => k.key === value);
}

export function activityLabel(kind: string, lang: "ar" | "en"): string {
  const found = ACTIVITY_KINDS.find((k) => k.key === kind);
  if (!found) return kind;
  return lang === "ar" ? found.ar : found.en;
}
