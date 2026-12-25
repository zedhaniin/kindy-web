import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  if (!user.hasSeenIntro) {
    redirect("/onboarding");
  }

  return <AppShell userId={user.id}>{children}</AppShell>;
}
