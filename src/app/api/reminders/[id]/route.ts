import crypto from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { reminders, sparkTransactions, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";

export async function PATCH(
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

    const todayKey = getJakartaDateKey();
    const todayStart = new Date(`${todayKey}T00:00:00+07:00`);

    const outcome = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(reminders)
        .where(and(eq(reminders.id, id), eq(reminders.userId, session.userId)))
        .limit(1);

      if (!existing) {
        return null;
      }

      const updates: Partial<{
        title: string;
        description: string | null;
        dueAt: Date;
        category: "self_care" | "belajar" | "kegiatan" | "lainnya";
        notifyEnabled: boolean;
        isDone: boolean;
        completedAt: Date | null;
        isArchived: boolean;
      }> = {};

      if (typeof body.title === "string") {
        updates.title = body.title.trim().slice(0, 160) || existing.title;
      }
      if (typeof body.description === "string") {
        updates.description = body.description.trim().slice(0, 280) || null;
      }
      if (typeof body.dueAt === "string") {
        const parsed = new Date(body.dueAt);
        if (!Number.isNaN(parsed.getTime())) updates.dueAt = parsed;
      }
      if (typeof body.category === "string") {
        updates.category = body.category as
          | "self_care"
          | "belajar"
          | "kegiatan"
          | "lainnya";
      }
      if (typeof body.notifyEnabled === "boolean") {
        updates.notifyEnabled = body.notifyEnabled;
      }
      if (typeof body.isArchived === "boolean") {
        updates.isArchived = body.isArchived;
      }

      let sparksAwarded = 0;
      if (typeof body.isDone === "boolean") {
        updates.isDone = body.isDone;
        updates.completedAt = body.isDone ? new Date() : null;

        if (body.isDone && !existing.isDone) {
          const [alreadyRewarded] = await tx
            .select({ id: sparkTransactions.id })
            .from(sparkTransactions)
            .where(
              and(
                eq(sparkTransactions.userId, session.userId),
                eq(sparkTransactions.source, "reminder_done"),
                gte(sparkTransactions.createdAt, todayStart)
              )
            )
            .limit(1);

          if (!alreadyRewarded) {
            sparksAwarded = 10;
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
              source: "reminder_done",
              description: `Menyelesaikan pengingat "${existing.title}"`,
            });
          }
        }
      }

      await tx
        .update(reminders)
        .set(updates)
        .where(and(eq(reminders.id, id), eq(reminders.userId, session.userId)));

      const [updated] = await tx
        .select()
        .from(reminders)
        .where(and(eq(reminders.id, id), eq(reminders.userId, session.userId)))
        .limit(1);

      return { reminder: updated, sparksAwarded };
    });

    if (!outcome) {
      return NextResponse.json(
        { message: "Pengingat tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(outcome);
  } catch (err) {
    console.error("Update reminder error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui pengingat." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await db
      .delete(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, session.userId)));

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete reminder error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus pengingat." },
      { status: 500 }
    );
  }
}
