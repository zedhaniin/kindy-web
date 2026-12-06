import { redirect } from "next/navigation";
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";
import { getCurrentUser } from "@/lib/auth";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ tour?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { tour } = await searchParams;
  if (user.hasCompletedOnboarding && tour !== "1") {
    redirect("/dashboard");
  }

  return <OnboardingTour userName={user.name} />;
}
