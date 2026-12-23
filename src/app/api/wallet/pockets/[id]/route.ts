import { and, eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { walletPockets, walletTransactions } from "@/db/schema";
import { getSession } from "@/lib/auth";

const updatePocketSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  targetAmountIdr: z.number().int().positive().nullable().optional(),
  colorToken: z
    .enum([
      "brand-pastel",
      "mood-calm-bg",
      "mood-happy-bg",
      "mood-energized-bg",
      "mood-sad-bg",
    ])
    .optional(),
});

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
    const raw = await request.json();
    const parsed = updatePocketSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Data tidak valid." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(walletPockets)
      .where(
        and(eq(walletPockets.id, id), eq(walletPockets.userId, session.userId))
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Kantong tidak ditemukan." },
        { status: 404 }
      );
    }

    await db
      .update(walletPockets)
      .set(parsed.data)
      .where(
        and(eq(walletPockets.id, id), eq(walletPockets.userId, session.userId))
      );

    const [updated] = await db
      .select()
      .from(walletPockets)
      .where(
        and(eq(walletPockets.id, id), eq(walletPockets.userId, session.userId))
      )
      .limit(1);

    return NextResponse.json({ pocket: updated });
  } catch (err) {
    console.error("Update wallet pocket error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui kantong." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const [existing] = await db
    .select()
    .from(walletPockets)
    .where(
      and(eq(walletPockets.id, id), eq(walletPockets.userId, session.userId))
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { message: "Kantong tidak ditemukan." },
      { status: 404 }
    );
  }

  if (existing.isDefault) {
    return NextResponse.json(
      { message: "Kantong utama tidak bisa dihapus." },
      { status: 400 }
    );
  }

  const [usedTx] = await db
    .select({ id: walletTransactions.id })
    .from(walletTransactions)
    .where(
      and(
        eq(walletTransactions.userId, session.userId),
        or(
          eq(walletTransactions.pocketId, id),
          eq(walletTransactions.toPocketId, id)
        )
      )
    )
    .limit(1);

  if (usedTx) {
    return NextResponse.json(
      {
        message:
          "Kantong ini masih memiliki riwayat transaksi. Hapus transaksinya dulu sebelum menghapus kantong.",
      },
      { status: 409 }
    );
  }

  await db
    .delete(walletPockets)
    .where(
      and(eq(walletPockets.id, id), eq(walletPockets.userId, session.userId))
    );

  return NextResponse.json({ ok: true });
}
