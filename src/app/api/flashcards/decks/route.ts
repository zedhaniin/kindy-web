import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { flashcardDecks, type AccentColor } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const decks = await db
    .select()
    .from(flashcardDecks)
    .where(eq(flashcardDecks.userId, session.userId))
    .orderBy(desc(flashcardDecks.createdAt));

  return NextResponse.json({ decks });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const description = body.description
      ? String(body.description).trim().slice(0, 280)
      : null;
    const color = (body.color ?? "sky") as AccentColor;

    if (!title) {
      return NextResponse.json(
        { message: "Nama deck belajar wajib diisi ya." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(flashcardDecks).values({
      id,
      userId: session.userId,
      title: title.slice(0, 140),
      description,
      color,
    });

    const [deck] = await db
      .select()
      .from(flashcardDecks)
      .where(eq(flashcardDecks.id, id))
      .limit(1);

    return NextResponse.json({ deck }, { status: 201 });
  } catch (err) {
    console.error("Create deck error:", err);
    return NextResponse.json(
      { message: "Gagal membuat deck flashcard." },
      { status: 500 }
    );
  }
}
