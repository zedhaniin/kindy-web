import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { diaries, type MoodType, type PaperTheme } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const updates: Partial<{
      title: string;
      content: string;
      moodTag: MoodType;
      paperTheme: PaperTheme;
      isArchived: boolean;
      archivedAt: Date | null;
    }> = {};

    if (typeof body.title === "string") {
      updates.title = body.title.trim().slice(0, 180) || "Catatan Harian";
    }
    if (typeof body.content === "string") {
      const trimmed = body.content.trim();
      if (!trimmed) {
        return NextResponse.json(
          { message: "Isi diary nggak boleh kosong." },
          { status: 400 }
        );
      }
      updates.content = trimmed;
    }
    if (typeof body.moodTag === "string") {
      updates.moodTag = body.moodTag as MoodType;
    }
    if (typeof body.paperTheme === "string") {
      updates.paperTheme = body.paperTheme as PaperTheme;
    }
    if (typeof body.isArchived === "boolean") {
      updates.isArchived = body.isArchived;
      updates.archivedAt = body.isArchived ? new Date() : null;
    }

    await db
      .update(diaries)
      .set(updates)
      .where(and(eq(diaries.id, id), eq(diaries.userId, session.userId)));

    const [updated] = await db
      .select()
      .from(diaries)
      .where(and(eq(diaries.id, id), eq(diaries.userId, session.userId)))
      .limit(1);

    if (!updated) {
      return NextResponse.json(
        { message: "Diary tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ diary: updated });
  } catch (err) {
    console.error("Update diary error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui diary." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await db
      .delete(diaries)
      .where(and(eq(diaries.id, id), eq(diaries.userId, session.userId)));

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete diary error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus diary." },
      { status: 500 }
    );
  }
}
