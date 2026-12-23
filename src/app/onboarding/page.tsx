import { redirect } from "next/navigation";
import { OnboardingCarousel } from "@/components/onboarding/OnboardingCarousel";
import { getCurrentUser } from "@/lib/auth";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  if (user.hasSeenIntro) {
    redirect("/home");
  }

  return <OnboardingCarousel fullName={user.fullName} />;
}
