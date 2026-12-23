import { redirect } from "next/navigation";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { getCurrentUser } from "@/lib/auth";
import { getHomeData } from "@/lib/home";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const data = await getHomeData(user.id);
  if (!data) {
    redirect("/api/auth/logout");
  }

  return <HomeDashboard {...data} />;
}
