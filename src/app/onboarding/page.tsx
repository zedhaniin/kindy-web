import { redirect } from "next/navigation";
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";
import { getCurrentUser } from "@/lib/auth";
import { normalizePetType } from "@/lib/kindy-theme";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ tour?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const { tour } = await searchParams;
  if (user.hasCompletedOnboarding && tour !== "1") {
    redirect("/dashboard");
  }

  return (
    <OnboardingTour
      userName={user.name}
      initialPetType={normalizePetType(user.petType)}
    />
  );
}
