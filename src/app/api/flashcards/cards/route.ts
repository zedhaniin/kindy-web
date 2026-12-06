import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { flashcardDecks, flashcards } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const deckId = String(body.deckId ?? "");
    const frontText = String(body.frontText ?? "").trim();
    const backText = String(body.backText ?? "").trim();

    if (!deckId || !frontText || !backText) {
      return NextResponse.json(
        { message: "Pertanyaan depan dan jawaban belakang wajib diisi ya." },
        { status: 400 }
      );
    }

    const [deck] = await db
      .select({ id: flashcardDecks.id })
      .from(flashcardDecks)
      .where(
        and(
          eq(flashcardDecks.id, deckId),
          eq(flashcardDecks.userId, session.userId)
        )
      )
      .limit(1);

    if (!deck) {
      return NextResponse.json(
        { message: "Deck tidak ditemukan." },
        { status: 404 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(flashcards).values({
      id,
      deckId,
      userId: session.userId,
      frontText,
      backText,
      masteryLevel: 0,
    });

    const [card] = await db
      .select()
      .from(flashcards)
      .where(eq(flashcards.id, id))
      .limit(1);

    return NextResponse.json({ card }, { status: 201 });
  } catch (err) {
    console.error("Create flashcard error:", err);
    return NextResponse.json(
      { message: "Gagal menambahkan kartu." },
      { status: 500 }
    );
  }
}
