import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";

const tourSchema = z.object({
  hasSeenTour: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = tourSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Input tidak valid." },
        { status: 400 }
      );
    }

    await db
      .update(users)
      .set({ hasSeenTour: parsed.data.hasSeenTour })
      .where(eq(users.id, session.userId));

    return NextResponse.json({
      hasSeenTour: parsed.data.hasSeenTour,
    });
  } catch (err) {
    console.error("Tour update error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui status tur." },
      { status: 500 }
    );
  }
}
