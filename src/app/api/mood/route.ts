import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { moodLogs, MOOD_VALUES, users } from "@/db/schema";
import { pickAffirmation } from "@/lib/affirmations";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";

const moodSchema = z.object({
  mood: z.enum(MOOD_VALUES),
  tags: z.array(z.string().trim().max(32)).max(6).optional().default([]),
  noteShort: z.string().trim().max(200).optional().nullable(),
  excludeAffirmationId: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = moodSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Pilihan mood belum valid.",
        },
        { status: 400 }
      );
    }

    const [user] = await db
      .select({ timezone: users.timezone })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const localDate = getLocalDateKey(user?.timezone ?? "Asia/Jakarta");
    const { mood, tags, noteShort, excludeAffirmationId } = parsed.data;

    await db.insert(moodLogs).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      mood,
      localDate,
      tagsJson: tags.length > 0 ? tags : null,
      noteShort: noteShort || null,
    });

    const tz = user?.timezone ?? "Asia/Jakarta";
    const streak = await recordMeaningfulActivity(session.userId, tz);
    const quest = await recordQuestProgress(
      session.userId,
      tz,
      "mood_checkin",
      1
    );

    const affirmation = await pickAffirmation({
      triggerKey: "mood_selected",
      mood,
      excludeId: excludeAffirmationId,
    });

    return NextResponse.json({
      message: "Perasaanmu hari ini tersimpan aman.",
      mood,
      localDate,
      affirmation,
      streak,
      quest,
    });
  } catch (err) {
    console.error("Mood check-in error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan mood hari ini." },
      { status: 500 }
    );
  }
}
