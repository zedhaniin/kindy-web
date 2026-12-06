import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, folders } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(documents)
    .where(eq(documents.userId, session.userId))
    .orderBy(desc(documents.createdAt));

  return NextResponse.json({ documents: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const folderId = body.folderId ? String(body.folderId) : null;
    const fileType = body.fileType === "pdf" ? "pdf" : "image";
    const cloudinaryPublicId = String(body.cloudinaryPublicId ?? "").trim();
    const cloudinaryUrl = String(body.cloudinaryUrl ?? "").trim();
    const resourceType = body.resourceType === "raw" ? "raw" : "image";
    const format = String(body.format ?? "unknown").slice(0, 16);
    const bytes = Math.max(0, Number(body.bytes ?? 0));

    if (!name || !cloudinaryPublicId || !cloudinaryUrl) {
      return NextResponse.json(
        { message: "Metadata file upload belum lengkap." },
        { status: 400 }
      );
    }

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

    const id = crypto.randomUUID();
    await db.insert(documents).values({
      id,
      userId: session.userId,
      folderId,
      name: name.slice(0, 180),
      fileType,
      cloudinaryPublicId,
      cloudinaryUrl,
      resourceType,
      format,
      bytes,
    });

    const [created] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    console.error("Save document error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan metadata file." },
      { status: 500 }
    );
  }
}
