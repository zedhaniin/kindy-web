import { redirect } from "next/navigation";
import { WellnessWorkspace } from "@/components/wellness/WellnessWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getWellnessStateForUser } from "@/lib/wellness";

export default async function WellnessPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const state = await getWellnessStateForUser(
    user.id,
    user.timezone,
    user.dailyWaterTarget
  );

  return (
    <WellnessWorkspace
      todayLocal={state.todayLocal}
      initialHabits={state.habits}
    />
  );
}
