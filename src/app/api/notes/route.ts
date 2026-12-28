import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { noteFolders, notes, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";

const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul catatan tidak boleh kosong.")
    .max(160),
  content: z
    .string()
    .trim()
    .min(1, "Isi catatan tidak boleh kosong.")
    .max(50000),
  folderId: z.string().nullable().optional(),
  isPinned: z.boolean().optional().default(false),
  promptUsed: z.string().trim().max(240).nullable().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, session.userId))
    .orderBy(desc(notes.isPinned), desc(notes.updatedAt));

  return NextResponse.json({ notes: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createNoteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Catatan belum lengkap.",
        },
        { status: 400 }
      );
    }

    const { title, content, folderId, isPinned, promptUsed } = parsed.data;

    let validFolderId: string | null = null;
    if (folderId) {
      const [folder] = await db
        .select({ id: noteFolders.id })
        .from(noteFolders)
        .where(
          and(
            eq(noteFolders.id, folderId),
            eq(noteFolders.userId, session.userId)
          )
        )
        .limit(1);
      if (folder) validFolderId = folder.id;
    }

    const id = crypto.randomUUID();
    await db.insert(notes).values({
      id,
      userId: session.userId,
      folderId: validFolderId,
      title,
      content,
      isPinned,
      promptUsed: promptUsed || null,
    });

    const [user] = await db
      .select({ timezone: users.timezone })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const tz = user?.timezone ?? "Asia/Jakarta";
    await recordMeaningfulActivity(session.userId, tz);
    await recordQuestProgress(session.userId, tz, "notes_create_1", 1);

    const [created] = await db
      .select()
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);

    return NextResponse.json({ note: created }, { status: 201 });
  } catch (err) {
    console.error("Create note error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan catatan." },
      { status: 500 }
    );
  }
}
