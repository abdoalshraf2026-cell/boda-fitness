import { ExerciseListPage } from "@/components/listpage";
export const dynamic = "force-dynamic";
export const metadata = { title: "اللياقة والكارديو" };
export default function Page() {
  return (
    <ExerciseListPage
      titleAr="اللياقة والكارديو"
      titleEn="Cardio & fitness"
      subAr="مشي، جري، دراجة، سباحة، حبل، ومقاومة — لصحة القلب والتنفس. بدون وعود سريعة أو تخسيس موضعي."
      subEn="Walking, running, cycling, swimming, rope and resistance for heart and lung health. No fast-result or spot-reduction promises."
      where={{ OR: [{ group: "cardio" }, { level: "beginner" }] }}
    />
  );
}
