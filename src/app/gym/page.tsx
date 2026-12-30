import { ExerciseListPage } from "@/components/listpage";
export const dynamic = "force-dynamic";
export const metadata = { title: "تمارين الجيم" };
export default function Page() {
  return (
    <ExerciseListPage
      titleAr="تمارين الجيم"
      titleEn="Gym workouts"
      subAr="تمارين البار والدمبل والأجهزة، بالخطوات والأخطاء الشائعة لكل حركة."
      subEn="Barbell, dumbbell and machine work, with steps and common mistakes for each movement."
      where={{ place: { in: ["gym", "both"] } }}
    />
  );
}
