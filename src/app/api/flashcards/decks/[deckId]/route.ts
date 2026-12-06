import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { flashcardDecks } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ deckId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { deckId } = await context.params;
    await db
      .delete(flashcardDecks)
      .where(
        and(
          eq(flashcardDecks.id, deckId),
          eq(flashcardDecks.userId, session.userId)
        )
      );

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete deck error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus deck." },
      { status: 500 }
    );
  }
}
