import { LandingClientExperience } from "@/components/landing/LandingClientExperience";
import { getSession } from "@/lib/auth";

export default async function LandingPage() {
  const session = await getSession();
  const isLoggedIn = Boolean(session);

  return <LandingClientExperience isLoggedIn={isLoggedIn} />;
}
