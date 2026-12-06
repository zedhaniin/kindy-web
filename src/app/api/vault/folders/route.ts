import crypto from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { folders, type AccentColor } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(folders)
    .where(eq(folders.userId, session.userId))
    .orderBy(asc(folders.name));

  return NextResponse.json({ folders: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const color = (body.color ?? "sunny") as AccentColor;
    const parentId = body.parentId ? String(body.parentId) : null;

    if (!name) {
      return NextResponse.json(
        { message: "Nama folder wajib diisi ya." },
        { status: 400 }
      );
    }

    if (parentId) {
      const [parent] = await db
        .select({ id: folders.id })
        .from(folders)
        .where(
          and(eq(folders.id, parentId), eq(folders.userId, session.userId))
        )
        .limit(1);
      if (!parent) {
        return NextResponse.json(
          { message: "Folder induk tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    const id = crypto.randomUUID();
    await db.insert(folders).values({
      id,
      userId: session.userId,
      parentId,
      name: name.slice(0, 120),
      color,
    });

    const [created] = await db
      .select()
      .from(folders)
      .where(eq(folders.id, id))
      .limit(1);

    return NextResponse.json({ folder: created }, { status: 201 });
  } catch (err) {
    console.error("Create folder error:", err);
    return NextResponse.json(
      { message: "Gagal membuat folder." },
      { status: 500 }
    );
  }
}
