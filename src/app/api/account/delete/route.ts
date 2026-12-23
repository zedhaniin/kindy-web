import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import {
  authAccounts,
  focusCategories,
  users,
  walletPockets,
  walletTransactions,
} from "@/db/schema";
import { clearSessionCookie, getSession, verifyPassword } from "@/lib/auth";

const deleteAccountSchema = z.object({
  confirmationText: z
    .string()
    .trim()
    .refine((val) => val === "HAPUS AKUN", {
      message: 'Ketik tepat "HAPUS AKUN" untuk mengonfirmasi penghapusan.',
    }),
  password: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = deleteAccountSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Konfirmasi penghapusan salah.",
        },
        { status: 400 }
      );
    }

    const [credAccount] = await db
      .select()
      .from(authAccounts)
      .where(
        and(
          eq(authAccounts.userId, session.userId),
          eq(authAccounts.provider, "credentials")
        )
      )
      .limit(1);

    if (credAccount?.passwordHash) {
      const provided = parsed.data.password ?? "";
      if (!provided) {
        return NextResponse.json(
          { message: "Masukkan password akunmu untuk verifikasi akhir." },
          { status: 400 }
        );
      }
      const valid = await verifyPassword(provided, credAccount.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { message: "Password salah. Akun tidak jadi dihapus." },
          { status: 403 }
        );
      }
    }

    await db.transaction(async (tx) => {
      // wallet_transactions has ON DELETE RESTRICT to wallet_pockets, so remove them first
      await tx
        .delete(walletTransactions)
        .where(eq(walletTransactions.userId, session.userId));
      await tx
        .delete(walletPockets)
        .where(eq(walletPockets.userId, session.userId));
      await tx
        .delete(focusCategories)
        .where(eq(focusCategories.userId, session.userId));
      await tx.delete(users).where(eq(users.id, session.userId));
    });

    await clearSessionCookie();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete account error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus akun secara permanen." },
      { status: 500 }
    );
  }
}
