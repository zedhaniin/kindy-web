import { redirect } from "next/navigation";
import { CheckInRouteClient } from "@/components/checkin/CheckInRouteClient";
import { getCurrentUser } from "@/lib/auth";

export default async function CheckInPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  return <CheckInRouteClient />;
}
