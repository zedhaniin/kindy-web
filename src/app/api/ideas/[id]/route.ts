import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { folders, ideas, type AccentColor } from "@/db/schema";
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
      content: string;
      category: "ide" | "random" | "belajar" | "self_care";
      color: AccentColor;
      folderId: string | null;
      isPinned: boolean;
      isArchived: boolean;
      archivedAt: Date | null;
    }> = {};

    if (typeof body.content === "string") {
      const trimmed = body.content.trim();
      if (!trimmed) {
        return NextResponse.json(
          { message: "Catatan tidak boleh kosong." },
          { status: 400 }
        );
      }
      updates.content = trimmed;
    }
    if (typeof body.category === "string") {
      updates.category = body.category as
        | "ide"
        | "random"
        | "belajar"
        | "self_care";
    }
    if (typeof body.color === "string") {
      updates.color = body.color as AccentColor;
    }
    if (body.folderId !== undefined) {
      const folderId = body.folderId ? String(body.folderId) : null;
      if (folderId) {
        const [folder] = await db
          .select({ id: folders.id })
          .from(folders)
          .where(
            and(eq(folders.id, folderId), eq(folders.userId, session.userId))
          )
          .limit(1);
        if (!folder) {
          return NextResponse.json(
            { message: "Folder tujuan tidak ditemukan." },
            { status: 404 }
          );
        }
      }
      updates.folderId = folderId;
    }
    if (typeof body.isPinned === "boolean") {
      updates.isPinned = body.isPinned;
    }
    if (typeof body.isArchived === "boolean") {
      updates.isArchived = body.isArchived;
      updates.archivedAt = body.isArchived ? new Date() : null;
    }

    await db
      .update(ideas)
      .set(updates)
      .where(and(eq(ideas.id, id), eq(ideas.userId, session.userId)));

    const [updated] = await db
      .select()
      .from(ideas)
      .where(and(eq(ideas.id, id), eq(ideas.userId, session.userId)))
      .limit(1);

    if (!updated) {
      return NextResponse.json(
        { message: "Ide tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ idea: updated });
  } catch (err) {
    console.error("Update idea error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui ide." },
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
      .delete(ideas)
      .where(and(eq(ideas.id, id), eq(ideas.userId, session.userId)));

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete idea error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus ide." },
      { status: 500 }
    );
  }
}
