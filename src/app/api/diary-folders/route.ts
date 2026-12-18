import crypto from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { diaryFolders, type AccentColor } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const folders = await db
    .select()
    .from(diaryFolders)
    .where(eq(diaryFolders.userId, session.userId))
    .orderBy(asc(diaryFolders.name));

  return NextResponse.json({ folders });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const color = (body.color ?? "pink") as AccentColor;

    if (!name) {
      return NextResponse.json(
        { message: "Nama topik/folder wajib diisi ya." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(diaryFolders).values({
      id,
      userId: session.userId,
      name: name.slice(0, 80),
      color,
    });

    const [created] = await db
      .select()
      .from(diaryFolders)
      .where(eq(diaryFolders.id, id))
      .limit(1);

    return NextResponse.json({ folder: created }, { status: 201 });
  } catch (err) {
    console.error("Create diary folder error:", err);
    return NextResponse.json(
      { message: "Gagal membuat folder topik diary." },
      { status: 500 }
    );
  }
}
