import crypto from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  diaries,
  diaryFolders,
  sparkTransactions,
  users,
  type MoodType,
  type PaperTheme,
} from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(diaries)
    .where(eq(diaries.userId, session.userId))
    .orderBy(desc(diaries.createdAt));

  return NextResponse.json({ diaries: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const rawTitle = String(body.title ?? "").trim();
    const content = String(body.content ?? "").trim();
    const moodTag = (body.moodTag ?? "calm") as MoodType;
    const paperTheme = (body.paperTheme ?? "clean") as PaperTheme;
    const folderId = body.folderId ? String(body.folderId) : null;

    if (!content) {
      return NextResponse.json(
        { message: "Tulis sedikit cerita atau perasaanmu dulu ya." },
        { status: 400 }
      );
    }

    if (folderId) {
      const [folder] = await db
        .select({ id: diaryFolders.id })
        .from(diaryFolders)
        .where(
          and(
            eq(diaryFolders.id, folderId),
            eq(diaryFolders.userId, session.userId)
          )
        )
        .limit(1);

      if (!folder) {
        return NextResponse.json(
          { message: "Folder topik tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    const title = rawTitle || "Catatan Harian";
    const todayKey = getJakartaDateKey();
    const diaryId = crypto.randomUUID();

    const result = await db.transaction(async (tx) => {
      await tx.insert(diaries).values({
        id: diaryId,
        userId: session.userId,
        folderId,
        title: title.slice(0, 180),
        content,
        moodTag,
        paperTheme,
      });

      const [user] = await tx
        .select({ lastDiaryRewardDate: users.lastDiaryRewardDate })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      let sparksAwarded = 0;
      if (user && user.lastDiaryRewardDate !== todayKey) {
        sparksAwarded = 20;
        await tx
          .update(users)
          .set({
            lastDiaryRewardDate: todayKey,
            sparksBalance: sql`${users.sparksBalance} + ${sparksAwarded}`,
          })
          .where(eq(users.id, session.userId));

        await tx.insert(sparkTransactions).values({
          id: crypto.randomUUID(),
          userId: session.userId,
          amount: sparksAwarded,
          source: "diary",
          description: `Menulis Private Diary (${todayKey})`,
        });
      }

      const [created] = await tx
        .select()
        .from(diaries)
        .where(eq(diaries.id, diaryId))
        .limit(1);

      return { diary: created, sparksAwarded };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Create diary error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan diary." },
      { status: 500 }
    );
  }
}
