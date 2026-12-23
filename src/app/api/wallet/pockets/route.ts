import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users, walletPockets } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getWalletStateForUser } from "@/lib/wallet";

const createPocketSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kantong wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
  colorToken: z
    .enum([
      "brand-pastel",
      "mood-calm-bg",
      "mood-happy-bg",
      "mood-energized-bg",
      "mood-sad-bg",
    ])
    .default("brand-pastel"),
  targetAmountIdr: z.number().int().positive().nullable().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [user] = await db
    .select({ timezone: users.timezone })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const state = await getWalletStateForUser(
    session.userId,
    user?.timezone ?? "Asia/Jakarta"
  );

  return NextResponse.json(state);
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createPocketSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data kantong tidak valid.",
        },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(walletPockets).values({
      id,
      userId: session.userId,
      name: parsed.data.name,
      iconName: "Wallet",
      colorToken: parsed.data.colorToken,
      targetAmountIdr: parsed.data.targetAmountIdr ?? null,
      isDefault: false,
    });

    const [created] = await db
      .select()
      .from(walletPockets)
      .where(eq(walletPockets.id, id))
      .limit(1);

    return NextResponse.json(
      { pocket: created ? { ...created, balanceIdr: 0 } : null },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create wallet pocket error:", err);
    return NextResponse.json(
      { message: "Gagal membuat kantong tabungan." },
      { status: 500 }
    );
  }
}
