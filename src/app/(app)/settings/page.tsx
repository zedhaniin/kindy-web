import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { SettingsView } from "@/components/settings/SettingsView";
import { db } from "@/db";
import {
  authAccounts,
  googleCalendarConnections,
  pushSubscriptions,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ gcal?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const sp = await searchParams;

  const [accounts, gcalRows, pushRows] = await Promise.all([
    db
      .select({ provider: authAccounts.provider })
      .from(authAccounts)
      .where(eq(authAccounts.userId, user.id)),
    db
      .select({
        googleEmail: googleCalendarConnections.googleEmail,
        syncEnabled: googleCalendarConnections.syncEnabled,
      })
      .from(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, user.id))
      .limit(1),
    db
      .select({ id: pushSubscriptions.id })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, user.id)),
  ]);

  const gcalConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const pushConfigured = Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
  );

  return (
    <SettingsView
      initialUser={{
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
        timezone: user.timezone,
        theme: user.theme,
        petNickname: user.petNickname,
        dailyWaterTarget: user.dailyWaterTarget,
        hideNotesPreview: user.hideNotesPreview,
        hideWalletAmounts: user.hideWalletAmounts,
      }}
      linkedProviders={accounts.map((a) => a.provider)}
      initialGcal={{
        configured: gcalConfigured,
        connected: Boolean(gcalRows[0]),
        googleEmail: gcalRows[0]?.googleEmail ?? null,
        syncEnabled: gcalRows[0]?.syncEnabled ?? false,
      }}
      initialPush={{
        configured: pushConfigured,
        publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null,
        subscriptionCount: pushRows.length,
      }}
      gcalCallbackStatus={sp.gcal ?? null}
    />
  );
}
