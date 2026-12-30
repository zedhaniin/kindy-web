import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/db";
import { notifications } from "@/db/schema";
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

  const recentNotifs = await db
    .select({
      id: notifications.id,
      title: notifications.title,
      body: notifications.body,
      actionUrl: notifications.actionUrl,
      isRead: notifications.isRead,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .where(eq(notifications.userId, user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(12);

  const initialNotifications = recentNotifs.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    actionUrl: n.actionUrl,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  }));

  const initialUnreadCount = initialNotifications.filter(
    (n) => !n.isRead
  ).length;

  return (
    <div className="kindy-app min-h-screen bg-[#FBF7F0] text-[#0F2033]">
      <AppShell
        userId={user.id}
        userSummary={{
          username: user.username,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          currentStreak: user.currentStreak,
          petLevel: user.petLevel,
          petXp: user.petXp,
        }}
        initialNotifications={initialNotifications}
        initialUnreadCount={initialUnreadCount}
      >
        {children}
      </AppShell>
    </div>
  );
}
