import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { diaries, ideas, reminders } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function POST(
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
    const target = body.target as "diary" | "reminder";

    const [idea] = await db
      .select()
      .from(ideas)
      .where(and(eq(ideas.id, id), eq(ideas.userId, session.userId)))
      .limit(1);

    if (!idea) {
      return NextResponse.json(
        { message: "Ide tidak ditemukan." },
        { status: 404 }
      );
    }

    if (target === "diary") {
      const firstLine = idea.content.split("\n")[0].slice(0, 80);
      await db.insert(diaries).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        title: firstLine || "Dari Idea Dump",
        content: idea.content,
        moodTag: "calm",
        paperTheme: "clean",
      });

      return NextResponse.json({
        message: "Ide berhasil disalin ke Private Diary!",
        redirectTo: "/diary",
      });
    }

    if (target === "reminder") {
      const title = idea.content.split("\n")[0].slice(0, 150) || "Pengingat dari Ide";
      const dueAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
      const category =
        idea.category === "belajar"
          ? "belajar"
          : idea.category === "self_care"
            ? "self_care"
            : "kegiatan";

      await db.insert(reminders).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        title,
        description: idea.content.slice(0, 280),
        dueAt,
        category,
      });

      return NextResponse.json({
        message: "Ide berhasil dijadikan Pengingat di Kalender!",
        redirectTo: "/calendar",
      });
    }

    return NextResponse.json(
      { message: "Target konversi tidak valid." },
      { status: 400 }
    );
  } catch (err) {
    console.error("Convert idea error:", err);
    return NextResponse.json(
      { message: "Gagal mengonversi ide." },
      { status: 500 }
    );
  }
}
