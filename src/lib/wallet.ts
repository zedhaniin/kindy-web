import crypto from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { walletPockets, walletTransactions } from "@/db/schema";
import { getLocalDateKey } from "@/lib/timezone";
import {
  WALLET_CATEGORIES,
  type WalletPocketDto,
  type WalletTransactionDto,
} from "@/lib/wallet-shared";

export { WALLET_CATEGORIES, type WalletPocketDto, type WalletTransactionDto };

export async function getWalletStateForUser(
  userId: string,
  timezone = "Asia/Jakarta"
) {
  const todayLocal = getLocalDateKey(timezone);
  const monthPrefix = todayLocal.slice(0, 7);

  let pockets = await db
    .select()
    .from(walletPockets)
    .where(eq(walletPockets.userId, userId))
    .orderBy(desc(walletPockets.isDefault), asc(walletPockets.createdAt));

  // Auto-seed 4 default pockets for first-time wallet visit
  if (pockets.length === 0) {
    const defaults = [
      {
        name: "Saldo Utama",
        iconName: "Wallet",
        colorToken: "brand-pastel",
        isDefault: true,
      },
      {
        name: "Uang Kos",
        iconName: "Home",
        colorToken: "mood-calm-bg",
        isDefault: false,
      },
      {
        name: "Dana Darurat",
        iconName: "Shield",
        colorToken: "mood-sad-bg",
        isDefault: false,
      },
      {
        name: "Uang Jajan",
        iconName: "Coffee",
        colorToken: "mood-happy-bg",
        isDefault: false,
      },
    ];

    await db.insert(walletPockets).values(
      defaults.map((p) => ({
        id: crypto.randomUUID(),
        userId,
        name: p.name,
        iconName: p.iconName,
        colorToken: p.colorToken,
        targetAmountIdr: null,
        isDefault: p.isDefault,
      }))
    );

    pockets = await db
      .select()
      .from(walletPockets)
      .where(eq(walletPockets.userId, userId))
      .orderBy(desc(walletPockets.isDefault), asc(walletPockets.createdAt));
  }

  const txRows = await db
    .select()
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, userId))
    .orderBy(desc(walletTransactions.localDate), desc(walletTransactions.createdAt));

  // Compute exact BIGINT ledger balance per pocket
  const balanceMap = new Map<string, number>();
  for (const p of pockets) {
    balanceMap.set(p.id, 0);
  }

  let totalBalanceIdr = 0;
  let monthIncomeIdr = 0;
  let monthExpenseIdr = 0;

  for (const tx of txRows) {
    const isThisMonth = tx.localDate.startsWith(monthPrefix);
    if (tx.type === "income") {
      balanceMap.set(tx.pocketId, (balanceMap.get(tx.pocketId) ?? 0) + tx.amountIdr);
      totalBalanceIdr += tx.amountIdr;
      if (isThisMonth) monthIncomeIdr += tx.amountIdr;
    } else if (tx.type === "expense") {
      balanceMap.set(tx.pocketId, (balanceMap.get(tx.pocketId) ?? 0) - tx.amountIdr);
      totalBalanceIdr -= tx.amountIdr;
      if (isThisMonth) monthExpenseIdr += tx.amountIdr;
    } else if (tx.type === "transfer") {
      // Internal transfer adjusts both pockets atomically and NEVER alters monthly income/expense totals
      balanceMap.set(tx.pocketId, (balanceMap.get(tx.pocketId) ?? 0) - tx.amountIdr);
      if (tx.toPocketId) {
        balanceMap.set(
          tx.toPocketId,
          (balanceMap.get(tx.toPocketId) ?? 0) + tx.amountIdr
        );
      }
    }
  }

  const pocketDtos: WalletPocketDto[] = pockets.map((p) => ({
    id: p.id,
    name: p.name,
    iconName: p.iconName,
    colorToken: p.colorToken,
    targetAmountIdr: p.targetAmountIdr,
    isDefault: p.isDefault,
    balanceIdr: balanceMap.get(p.id) ?? 0,
  }));

  const transactionDtos: WalletTransactionDto[] = txRows.map((t) => ({
    id: t.id,
    type: t.type,
    amountIdr: t.amountIdr,
    pocketId: t.pocketId,
    toPocketId: t.toPocketId,
    category: t.category,
    note: t.note,
    localDate: t.localDate,
    createdAt: t.createdAt.toISOString(),
  }));

  return {
    todayLocal,
    monthPrefix,
    totalBalanceIdr,
    monthIncomeIdr,
    monthExpenseIdr,
    pockets: pocketDtos,
    transactions: transactionDtos,
  };
}
