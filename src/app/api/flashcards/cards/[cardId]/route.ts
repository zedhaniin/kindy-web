import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { flashcards } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ cardId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { cardId } = await context.params;
    const body = await request.json();

    const updates: Partial<{
      frontText: string;
      backText: string;
      masteryLevel: number;
      lastReviewedAt: Date;
    }> = {};

    if (typeof body.frontText === "string" && body.frontText.trim()) {
      updates.frontText = body.frontText.trim();
    }
    if (typeof body.backText === "string" && body.backText.trim()) {
      updates.backText = body.backText.trim();
    }
    if (typeof body.masteryLevel === "number") {
      updates.masteryLevel = Math.max(0, Math.min(2, body.masteryLevel));
      updates.lastReviewedAt = new Date();
    }

    await db
      .update(flashcards)
      .set(updates)
      .where(
        and(eq(flashcards.id, cardId), eq(flashcards.userId, session.userId))
      );

    const [updated] = await db
      .select()
      .from(flashcards)
      .where(
        and(eq(flashcards.id, cardId), eq(flashcards.userId, session.userId))
      )
      .limit(1);

    if (!updated) {
      return NextResponse.json(
        { message: "Kartu tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ card: updated });
  } catch (err) {
    console.error("Update flashcard error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui kartu." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ cardId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { cardId } = await context.params;
    await db
      .delete(flashcards)
      .where(
        and(eq(flashcards.id, cardId), eq(flashcards.userId, session.userId))
      );

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete flashcard error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus kartu." },
      { status: 500 }
    );
  }
}
