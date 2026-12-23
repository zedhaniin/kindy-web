import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { noteFolders, notes, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { recordMeaningfulActivity } from "@/lib/streak";

const updateNoteSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  content: z.string().trim().min(1).max(50000).optional(),
  folderId: z.string().nullable().optional(),
  isPinned: z.boolean().optional(),
});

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
    const raw = await request.json();
    const parsed = updateNoteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Update tidak valid." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, session.userId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Catatan tidak ditemukan." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updates: Partial<typeof notes.$inferInsert> = {};

    if (data.title !== undefined) updates.title = data.title;
    if (data.content !== undefined) updates.content = data.content;
    if (data.isPinned !== undefined) updates.isPinned = data.isPinned;
    if (data.folderId !== undefined) {
      if (data.folderId === null) {
        updates.folderId = null;
      } else {
        const [folder] = await db
          .select({ id: noteFolders.id })
          .from(noteFolders)
          .where(
            and(
              eq(noteFolders.id, data.folderId),
              eq(noteFolders.userId, session.userId)
            )
          )
          .limit(1);
        updates.folderId = folder ? folder.id : null;
      }
    }

    await db
      .update(notes)
      .set(updates)
      .where(and(eq(notes.id, id), eq(notes.userId, session.userId)));

    if (data.title !== undefined || data.content !== undefined) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);
      await recordMeaningfulActivity(
        session.userId,
        user?.timezone ?? "Asia/Jakarta"
      );
    }

    const [updated] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, session.userId)))
      .limit(1);

    return NextResponse.json({ note: updated });
  } catch (err) {
    console.error("Update note error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui catatan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const [existing] = await db
    .select({ id: notes.id })
    .from(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, session.userId)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { message: "Catatan tidak ditemukan." },
      { status: 404 }
    );
  }

  await db
    .delete(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, session.userId)));

  return NextResponse.json({ ok: true });
}
