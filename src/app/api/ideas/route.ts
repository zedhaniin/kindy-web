import crypto from "node:crypto";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  folders,
  ideas,
  sparkTransactions,
  users,
  type AccentColor,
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
    .from(ideas)
    .where(eq(ideas.userId, session.userId))
    .orderBy(desc(ideas.isPinned), desc(ideas.createdAt));

  return NextResponse.json({ ideas: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const content = String(body.content ?? "").trim();
    const category = (body.category ?? "ide") as
      | "ide"
      | "random"
      | "belajar"
      | "self_care";
    const color = (body.color ?? "sunny") as AccentColor;
    const folderId = body.folderId ? String(body.folderId) : null;

    if (!content) {
      return NextResponse.json(
        { message: "Isi catatan cepatmu dulu ya." },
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

    const ideaId = crypto.randomUUID();
    const todayKey = getJakartaDateKey();
    const todayStart = new Date(`${todayKey}T00:00:00+07:00`);

    const result = await db.transaction(async (tx) => {
      await tx.insert(ideas).values({
        id: ideaId,
        userId: session.userId,
        folderId,
        content,
        category,
        color,
      });

      const [existingReward] = await tx
        .select({ id: sparkTransactions.id })
        .from(sparkTransactions)
        .where(
          and(
            eq(sparkTransactions.userId, session.userId),
            eq(sparkTransactions.source, "idea_dump"),
            gte(sparkTransactions.createdAt, todayStart)
          )
        )
        .limit(1);

      let sparksAwarded = 0;
      if (!existingReward) {
        sparksAwarded = 5;
        await tx
          .update(users)
          .set({
            sparksBalance: sql`${users.sparksBalance} + ${sparksAwarded}`,
          })
          .where(eq(users.id, session.userId));

        await tx.insert(sparkTransactions).values({
          id: crypto.randomUUID(),
          userId: session.userId,
          amount: sparksAwarded,
          source: "idea_dump",
          description: `Menulis catatan di Notes (${todayKey})`,
        });
      }

      const [created] = await tx
        .select()
        .from(ideas)
        .where(eq(ideas.id, ideaId))
        .limit(1);

      return { idea: created, sparksAwarded };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Create idea error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan catatan." },
      { status: 500 }
    );
  }
}
