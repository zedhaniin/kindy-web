import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { noteFolders } from "@/db/schema";
import { getSession } from "@/lib/auth";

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
    .select({ id: noteFolders.id })
    .from(noteFolders)
    .where(
      and(eq(noteFolders.id, id), eq(noteFolders.userId, session.userId))
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { message: "Folder tidak ditemukan." },
      { status: 404 }
    );
  }

  await db
    .delete(noteFolders)
    .where(
      and(eq(noteFolders.id, id), eq(noteFolders.userId, session.userId))
    );

  return NextResponse.json({ ok: true });
}
