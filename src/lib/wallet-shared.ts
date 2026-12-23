import type { WalletTxType } from "@/db/schema";

export interface WalletPocketDto {
  id: string;
  name: string;
  iconName: string;
  colorToken: string;
  targetAmountIdr: number | null;
  isDefault: boolean;
  balanceIdr: number;
}

export interface WalletTransactionDto {
  id: string;
  type: WalletTxType;
  amountIdr: number;
  pocketId: string;
  toPocketId: string | null;
  category: string;
  note: string | null;
  localDate: string;
  createdAt: string;
}

export const WALLET_CATEGORIES = [
  "Uang Saku",
  "Makan & Minum",
  "Transport",
  "Belajar & Buku",
  "Tabungan",
  "Hiburan",
  "Lainnya",
] as const;
