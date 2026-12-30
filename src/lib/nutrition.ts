export type Sex = "male" | "female";
export type Activity = "low" | "moderate" | "high";
export type Goal = "maintain" | "fat_loss" | "muscle";

export const ACTIVITY_FACTOR: Record<Activity, number> = { low: 1.35, moderate: 1.55, high: 1.725 };

export function bmrMifflin(sex: Sex, weightKg: number, heightCm: number, age: number) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
}

export function calcTargets(input: { sex: Sex; weightKg: number; heightCm: number; age: number; activity: Activity; goal: Goal }) {
  const { sex, weightKg, heightCm, age, activity, goal } = input;
  const bmr = bmrMifflin(sex, weightKg, heightCm, age);
  const tdee = bmr * ACTIVITY_FACTOR[activity];
  // Conservative adjustment only: no crash deficits.
  const floor = sex === "male" ? 1500 : 1200;
  let target = tdee;
  if (goal === "fat_loss") target = Math.max(tdee * 0.85, floor);
  if (goal === "muscle") target = tdee * 1.08;
  target = Math.round(target / 10) * 10;

  const proteinPerKg = goal === "muscle" ? 1.8 : goal === "fat_loss" ? 1.6 : 1.4;
  const protein = Math.round(Math.min(proteinPerKg * weightKg, (target * 0.35) / 4));
  const fats = Math.round((target * (goal === "fat_loss" ? 0.27 : 0.28)) / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fats * 9) / 4));
  const waterMl = Math.round((weightKg * 33) / 50) * 50;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    target,
    protein,
    carbs,
    fats,
    waterMl,
    floorApplied: goal === "fat_loss" && tdee * 0.85 < floor,
    proteinPerKg,
  };
}

export function mealSplit(target: number) {
  return {
    breakfast: Math.round(target * 0.27),
    lunch: Math.round(target * 0.33),
    dinner: Math.round(target * 0.28),
    snack: Math.round(target * 0.12),
  };
}
