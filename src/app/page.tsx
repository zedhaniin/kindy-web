import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { LandingFeatureBento } from "@/components/landing/LandingFeatureBento";
import { LandingHero } from "@/components/landing/LandingHero";
import {
  LandingAboutSections,
  LandingClosingAndFaq,
} from "@/components/landing/LandingInfoSections";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { getSession } from "@/lib/auth";

export default async function LandingPage() {
  const session = await getSession();
  const isLoggedIn = Boolean(session);

  return (
    <div className="relative min-h-screen w-full bg-bg-base px-4 pt-0 pb-6 text-text-primary sm:px-8 sm:pb-8">
      <PloppBackdropShapes variant="canvas" />
      <LandingNavbar isLoggedIn={isLoggedIn} />

      <main className="mx-auto mt-4 max-w-5xl space-y-12 sm:mt-5">
        <LandingHero isLoggedIn={isLoggedIn} />
        <LandingAboutSections />
        <LandingFeatureBento />
        <LandingClosingAndFaq isLoggedIn={isLoggedIn} />
      </main>
    </div>
  );
}
