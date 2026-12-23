import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { SettingsView } from "@/components/settings/SettingsView";
import { db } from "@/db";
import { authAccounts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const accounts = await db
    .select({ provider: authAccounts.provider })
    .from(authAccounts)
    .where(eq(authAccounts.userId, user.id));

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
    />
  );
}
