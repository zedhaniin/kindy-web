import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { WellnessWorkspace } from "@/components/wellness/WellnessWorkspace";
import { db } from "@/db";
import { wellnessLogs } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";
import {
  DEFAULT_MEALS,
  DEFAULT_WORKOUTS,
  parseWellnessJson,
} from "@/lib/wellness";

export default async function WellnessPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const todayKey = getJakartaDateKey();
  const [row] = await db
    .select()
    .from(wellnessLogs)
    .where(
      and(
        eq(wellnessLogs.userId, user.id),
        eq(wellnessLogs.logDate, todayKey)
      )
    )
    .limit(1);

  return (
    <WellnessWorkspace
      initialWaterMl={row?.waterMl ?? 0}
      initialGoalMl={row?.waterGoalMl ?? 2000}
      initialMeals={parseWellnessJson(row?.mealsJson, DEFAULT_MEALS)}
      initialWorkouts={parseWellnessJson(row?.workoutsJson, DEFAULT_WORKOUTS)}
    />
  );
}
