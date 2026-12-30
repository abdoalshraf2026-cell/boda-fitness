import { ExerciseListPage } from "@/components/listpage";
export const dynamic = "force-dynamic";
export const metadata = { title: "تمارين المنزل" };
export default function Page() {
  return (
    <ExerciseListPage
      titleAr="تمارين المنزل"
      titleEn="Home workouts"
      subAr="تمارين وزن الجسم والمرونة والتوازن، بأدوات منزلية بسيطة أو بدون أدوات."
      subEn="Bodyweight, mobility and balance work, with simple household kit or none at all."
      where={{ place: { in: ["home", "both"] } }}
    />
  );
}
