import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { diaries, diaryFolders } from "@/db/schema";
import { getSession } from "@/lib/auth";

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
      .update(diaries)
      .set({ folderId: null })
      .where(and(eq(diaries.folderId, id), eq(diaries.userId, session.userId)));

    await db
      .delete(diaryFolders)
      .where(
        and(eq(diaryFolders.id, id), eq(diaryFolders.userId, session.userId))
      );

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete diary folder error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus folder topik." },
      { status: 500 }
    );
  }
}
