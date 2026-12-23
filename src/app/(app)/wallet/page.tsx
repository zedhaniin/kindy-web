import { redirect } from "next/navigation";
import { WalletWorkspace } from "@/components/wallet/WalletWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getWalletStateForUser } from "@/lib/wallet";

export default async function WalletPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const initialState = await getWalletStateForUser(user.id, user.timezone);

  return (
    <WalletWorkspace
      initialState={initialState}
      initialHideAmounts={user.hideWalletAmounts}
    />
  );
}
