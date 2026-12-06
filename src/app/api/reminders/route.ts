import crypto from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { reminders } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(reminders)
    .where(eq(reminders.userId, session.userId))
    .orderBy(asc(reminders.dueAt));

  return NextResponse.json({ reminders: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const description = body.description
      ? String(body.description).trim().slice(0, 280)
      : null;
    const dueAtRaw = String(body.dueAt ?? "");
    const category = (body.category ?? "kegiatan") as
      | "self_care"
      | "belajar"
      | "kegiatan"
      | "lainnya";
    const notifyEnabled =
      typeof body.notifyEnabled === "boolean" ? body.notifyEnabled : true;

    if (!title) {
      return NextResponse.json(
        { message: "Judul jadwal atau pengingat wajib diisi ya." },
        { status: 400 }
      );
    }

    const dueAt = dueAtRaw ? new Date(dueAtRaw) : new Date();
    if (Number.isNaN(dueAt.getTime())) {
      return NextResponse.json(
        { message: "Format tanggal/waktu belum valid." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(reminders).values({
      id,
      userId: session.userId,
      title: title.slice(0, 160),
      description,
      dueAt,
      category,
      notifyEnabled,
    });

    const [created] = await db
      .select()
      .from(reminders)
      .where(eq(reminders.id, id))
      .limit(1);

    return NextResponse.json({ reminder: created }, { status: 201 });
  } catch (err) {
    console.error("Create reminder error:", err);
    return NextResponse.json(
      { message: "Gagal membuat pengingat." },
      { status: 500 }
    );
  }
}
