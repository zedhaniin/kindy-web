import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { userCards } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ cardId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { cardId } = await context.params;
    const [existing] = await db
      .select()
      .from(userCards)
      .where(
        and(
          eq(userCards.userId, session.userId),
          eq(userCards.cardId, cardId)
        )
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Kartu belum ada di koleksimu." },
        { status: 404 }
      );
    }

    const nextPinned = !existing.isPinned;
    await db
      .update(userCards)
      .set({ isPinned: nextPinned })
      .where(eq(userCards.id, existing.id));

    return NextResponse.json({ isPinned: nextPinned });
  } catch (err) {
    console.error("Pin card error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui pin kartu." },
      { status: 500 }
    );
  }
}
