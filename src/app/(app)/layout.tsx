import { redirect } from "next/navigation";
import { AppTopBar } from "@/components/layout/AppTopBar";
import { Dock } from "@/components/reactbits/Dock";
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
  if (!user.hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-screen w-full pb-28 sm:pb-32">
      <AppTopBar userName={user.name} sparksBalance={user.sparksBalance} />
      <main className="mx-auto mt-6 w-full max-w-6xl px-4">{children}</main>
      <Dock />
    </div>
  );
}
