import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { affirmations, type MoodType } from "@/db/schema";

export async function pickAffirmation({
  triggerKey,
  mood = null,
  excludeId,
}: {
  triggerKey: string;
  mood?: MoodType | null;
  excludeId?: string | null;
}): Promise<{ id: string; message: string }> {
  const rows = await db
    .select({
      id: affirmations.id,
      message: affirmations.message,
    })
    .from(affirmations)
    .where(
      and(
        eq(affirmations.triggerKey, triggerKey),
        mood ? eq(affirmations.mood, mood) : isNull(affirmations.mood),
        eq(affirmations.isActive, true)
      )
    );

  if (rows.length === 0) {
    return {
      id: "fallback",
      message:
        "Pelan-pelan aja hari ini ya. Kindy selalu di sini nemenin langkahmu.",
    };
  }

  const pool =
    excludeId && rows.length > 1
      ? rows.filter((r) => r.id !== excludeId)
      : rows;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return chosen;
}
