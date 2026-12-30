import { redirect } from "next/navigation";
import { PetWardrobeWorkspace } from "@/components/pet/PetWardrobeWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getHomeData } from "@/lib/home";

export default async function PetWardrobePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const data = await getHomeData(user.id);
  if (!data) {
    redirect("/api/auth/logout");
  }

  return (
    <PetWardrobeWorkspace
      username={data.user.username}
      initialPetNickname={data.user.petNickname}
      todayMood={data.todayMood}
      initialPetState={data.petState}
      dailyQuests={data.dailyQuests}
    />
  );
}
