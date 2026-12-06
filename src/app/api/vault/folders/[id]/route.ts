import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { folders, type AccentColor } from "@/db/schema";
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

    const updates: Partial<{ name: string; color: AccentColor }> = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim().slice(0, 120);
    }
    if (typeof body.color === "string") {
      updates.color = body.color as AccentColor;
    }

    await db
      .update(folders)
      .set(updates)
      .where(and(eq(folders.id, id), eq(folders.userId, session.userId)));

    const [updated] = await db
      .select()
      .from(folders)
      .where(and(eq(folders.id, id), eq(folders.userId, session.userId)))
      .limit(1);

    if (!updated) {
      return NextResponse.json(
        { message: "Folder tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ folder: updated });
  } catch (err) {
    console.error("Update folder error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui folder." },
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

    // Move any child folders up to root so they aren't orphaned
    await db
      .update(folders)
      .set({ parentId: null })
      .where(
        and(eq(folders.parentId, id), eq(folders.userId, session.userId))
      );

    await db
      .delete(folders)
      .where(and(eq(folders.id, id), eq(folders.userId, session.userId)));

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete folder error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus folder." },
      { status: 500 }
    );
  }
}
