import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { moodCheckins, type MoodType } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";

const ALLOWED_MOODS: MoodType[] = [
  "happy",
  "calm",
  "tired",
  "anxious",
  "sad",
  "grateful",
];

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const mood = body.mood as MoodType;
    const note = body.note ? String(body.note).trim().slice(0, 280) : null;

    if (!ALLOWED_MOODS.includes(mood)) {
      return NextResponse.json(
        { message: "Pilihan mood belum valid." },
        { status: 400 }
      );
    }

    const today = getJakartaDateKey();

    const [existing] = await db
      .select()
      .from(moodCheckins)
      .where(
        and(
          eq(moodCheckins.userId, session.userId),
          eq(moodCheckins.checkinDate, today)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(moodCheckins)
        .set({ mood, note })
        .where(eq(moodCheckins.id, existing.id));
    } else {
      await db.insert(moodCheckins).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        mood,
        note,
        checkinDate: today,
      });
    }

    return NextResponse.json({
      message: "Perasaanmu hari ini tersimpan dengan aman 💛",
      mood,
      note,
      checkinDate: today,
    });
  } catch (err) {
    console.error("Mood check-in error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan mood hari ini." },
      { status: 500 }
    );
  }
}
