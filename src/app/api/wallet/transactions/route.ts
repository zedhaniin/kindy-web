import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users, walletPockets, walletTransactions } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";
import { getWalletStateForUser } from "@/lib/wallet";

const createTxSchema = z.object({
  type: z.enum(["income", "expense", "transfer"]),
  amountIdr: z
    .number()
    .int("Nominal harus bilangan bulat Rupiah.")
    .positive("Nominal harus lebih dari Rp 0.")
    .max(10_000_000_000, "Nominal terlalu besar."),
  pocketId: z.string().min(1, "Pilih kantong sumber."),
  toPocketId: z.string().nullable().optional(),
  category: z.string().trim().min(1).max(50).default("Lainnya"),
  note: z.string().trim().max(200).nullable().optional(),
  localDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD.")
    .optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createTxSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data transaksi tidak valid.",
        },
        { status: 400 }
      );
    }

    const { type, amountIdr, pocketId, toPocketId, category, note } =
      parsed.data;

    if (type === "transfer") {
      if (!toPocketId) {
        return NextResponse.json(
          { message: "Pilih kantong tujuan untuk transfer." },
          { status: 400 }
        );
      }
      if (toPocketId === pocketId) {
        return NextResponse.json(
          { message: "Kantong asal dan tujuan tidak boleh sama." },
          { status: 400 }
        );
      }
    }

    const [user] = await db
      .select({ timezone: users.timezone })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const tz = user?.timezone ?? "Asia/Jakarta";
    const localDate = parsed.data.localDate ?? getLocalDateKey(tz);

    const outcome = await db.transaction(async (tx) => {
      const [sourcePocket] = await tx
        .select({ id: walletPockets.id })
        .from(walletPockets)
        .where(
          and(
            eq(walletPockets.id, pocketId),
            eq(walletPockets.userId, session.userId)
          )
        )
        .limit(1);

      if (!sourcePocket) {
        return { error: "Kantong asal tidak ditemukan.", status: 404 as const };
      }

      if (type === "transfer" && toPocketId) {
        const [destPocket] = await tx
          .select({ id: walletPockets.id })
          .from(walletPockets)
          .where(
            and(
              eq(walletPockets.id, toPocketId),
              eq(walletPockets.userId, session.userId)
            )
          )
          .limit(1);

        if (!destPocket) {
          return {
            error: "Kantong tujuan tidak ditemukan.",
            status: 404 as const,
          };
        }
      }

      await tx.insert(walletTransactions).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        type,
        amountIdr,
        pocketId,
        toPocketId: type === "transfer" ? toPocketId ?? null : null,
        category: type === "transfer" ? "Transfer Internal" : category,
        note: note || null,
        localDate,
      });

      return { ok: true as const };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { message: outcome.error },
        { status: outcome.status }
      );
    }

    await recordMeaningfulActivity(session.userId, tz);
    await recordQuestProgress(session.userId, tz, "wallet_tx_1", 1);

    const state = await getWalletStateForUser(session.userId, tz);
    return NextResponse.json(state, { status: 201 });
  } catch (err) {
    console.error("Create wallet transaction error:", err);
    return NextResponse.json(
      { message: "Gagal mencatat transaksi." },
      { status: 500 }
    );
  }
}
