import crypto from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { noteFolders } from "@/db/schema";
import { getSession } from "@/lib/auth";

const folderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama folder tidak boleh kosong.")
    .max(50, "Nama folder maksimal 50 karakter."),
  colorToken: z
    .enum([
      "brand-pastel",
      "mood-happy-bg",
      "mood-calm-bg",
      "mood-energized-bg",
      "mood-sad-bg",
      "mood-anxious-bg",
    ])
    .default("brand-pastel"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(noteFolders)
    .where(eq(noteFolders.userId, session.userId))
    .orderBy(asc(noteFolders.name));

  return NextResponse.json({ folders: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = folderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data folder tidak valid.",
        },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(noteFolders).values({
      id,
      userId: session.userId,
      name: parsed.data.name,
      colorToken: parsed.data.colorToken,
    });

    const [created] = await db
      .select()
      .from(noteFolders)
      .where(eq(noteFolders.id, id))
      .limit(1);

    return NextResponse.json({ folder: created }, { status: 201 });
  } catch (err) {
    console.error("Create note folder error:", err);
    return NextResponse.json(
      { message: "Gagal membuat folder catatan." },
      { status: 500 }
    );
  }
}
