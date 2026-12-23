import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, walletTransactions } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getWalletStateForUser } from "@/lib/wallet";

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
    .select({ id: walletTransactions.id })
    .from(walletTransactions)
    .where(
      and(
        eq(walletTransactions.id, id),
        eq(walletTransactions.userId, session.userId)
      )
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { message: "Transaksi tidak ditemukan." },
      { status: 404 }
    );
  }

  await db
    .delete(walletTransactions)
    .where(
      and(
        eq(walletTransactions.id, id),
        eq(walletTransactions.userId, session.userId)
      )
    );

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
