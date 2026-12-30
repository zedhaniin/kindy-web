"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Wallet as WalletIcon,
  X,
} from "lucide-react";
import { DocumentFolderCard } from "@/components/ui/DocumentFolderCard";
import { KindyPageHeader } from "@/components/ui/KindyPageHeader";
import type { WalletTxType } from "@/db/schema";
import {
  SpendingRingCard,
  type KindySpendingCategory,
} from "@/components/wallet/SpendingRingCard";
import {
  WALLET_CATEGORIES,
  type WalletPocketDto,
  type WalletTransactionDto,
} from "@/lib/wallet-shared";
import { cn } from "@/lib/utils";

const POCKET_COLORS = [
  { token: "brand-pastel", label: "Biru", css: "var(--brand-pastel)" },
  { token: "mood-calm-bg", label: "Sage", css: "var(--mood-calm-bg)" },
  { token: "mood-happy-bg", label: "Mentega", css: "var(--mood-happy-bg)" },
  { token: "mood-energized-bg", label: "Persik", css: "var(--mood-energized-bg)" },
  { token: "mood-sad-bg", label: "Kabut", css: "var(--mood-sad-bg)" },
] as const;

function pocketBgCss(token: string): string {
  return (
    POCKET_COLORS.find((c) => c.token === token)?.css ?? "var(--brand-pastel)"
  );
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function WalletWorkspace({
  initialState,
  initialHideAmounts,
}: {
  initialState: {
    todayLocal: string;
    monthPrefix: string;
    totalBalanceIdr: number;
    monthIncomeIdr: number;
    monthExpenseIdr: number;
    pockets: WalletPocketDto[];
    transactions: WalletTransactionDto[];
  };
  initialHideAmounts: boolean;
}) {
  const [state, setState] = useState(initialState);
  const [hideAmounts, setHideAmounts] = useState(initialHideAmounts);
  const [txFilter, setTxFilter] = useState<"all" | WalletTxType>("all");

  // New transaction form
  const [txFormOpen, setTxFormOpen] = useState(false);
  const [txType, setTxType] = useState<WalletTxType>("expense");
  const [amountInput, setAmountInput] = useState("");
  const [pocketId, setPocketId] = useState(initialState.pockets[0]?.id ?? "");
  const [toPocketId, setToPocketId] = useState(
    initialState.pockets[1]?.id ?? initialState.pockets[0]?.id ?? ""
  );
  const [category, setCategory] = useState<string>(WALLET_CATEGORIES[1]);
  const [note, setNote] = useState("");
  const [txDate, setTxDate] = useState(initialState.todayLocal);
  const [savingTx, setSavingTx] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);

  // New pocket form
  const [pocketFormOpen, setPocketFormOpen] = useState(false);
  const [pocketName, setPocketName] = useState("");
  const [pocketTarget, setPocketTarget] = useState("");
  const [pocketColor, setPocketColor] = useState("brand-pastel");
  const [savingPocket, setSavingPocket] = useState(false);
  const [pocketError, setPocketError] = useState<string | null>(null);

  const mask = (amount: number) => (hideAmounts ? "Rp ••••••" : formatRupiah(amount));

  async function handleTogglePrivacy() {
    const next = !hideAmounts;
    setHideAmounts(next);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hideWalletAmounts: next }),
    }).catch(() => {});
  }

  async function handleCreateTx(e: React.FormEvent) {
    e.preventDefault();
    setTxError(null);
    const amountIdr = Number(amountInput.replace(/\D/g, ""));
    if (!Number.isInteger(amountIdr) || amountIdr <= 0) {
      setTxError("Masukkan nominal Rupiah yang valid (> 0).");
      return;
    }

    setSavingTx(true);
    try {
      const res = await fetch("/api/wallet/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: txType,
          amountIdr,
          pocketId,
          toPocketId: txType === "transfer" ? toPocketId : null,
          category,
          note: note.trim() || null,
          localDate: txDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTxError(data.message || "Gagal mencatat transaksi.");
        return;
      }

      setState(data);
      setAmountInput("");
      setNote("");
      setTxFormOpen(false);
    } catch {
      setTxError("Gagal terhubung ke server.");
    } finally {
      setSavingTx(false);
    }
  }

  async function handleDeleteTx(id: string) {
    const res = await fetch(`/api/wallet/transactions/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && data.pockets) {
      setState(data);
    }
  }

  async function handleCreatePocket(e: React.FormEvent) {
    e.preventDefault();
    if (!pocketName.trim() || savingPocket) return;
    setPocketError(null);
    setSavingPocket(true);

    const parsedTarget = pocketTarget.trim()
      ? Number(pocketTarget.replace(/\D/g, ""))
      : null;

    try {
      const res = await fetch("/api/wallet/pockets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pocketName.trim(),
          colorToken: pocketColor,
          targetAmountIdr: parsedTarget && parsedTarget > 0 ? parsedTarget : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPocketError(data.message || "Gagal menambah kantong.");
        return;
      }
      if (data.pocket) {
        setState((prev) => ({
          ...prev,
          pockets: [...prev.pockets, data.pocket],
        }));
      }
      setPocketName("");
      setPocketTarget("");
      setPocketFormOpen(false);
    } finally {
      setSavingPocket(false);
    }
  }

  async function handleDeletePocket(id: string) {
    setPocketError(null);
    const res = await fetch(`/api/wallet/pockets/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setPocketError(data.message || "Gagal menghapus kantong.");
      return;
    }
    setState((prev) => ({
      ...prev,
      pockets: prev.pockets.filter((p) => p.id !== id),
    }));
  }

  const visibleTx =
    txFilter === "all"
      ? state.transactions
      : state.transactions.filter((t) => t.type === txFilter);

  const pocketNameById = new Map(state.pockets.map((p) => [p.id, p.name]));

  const RING_PALETTE = [
    "#006BA0",
    "#18864D",
    "#D97706",
    "#C96A32",
    "#3889BE",
    "#5B738C",
  ];

  const monthExpenses = state.transactions.filter(
    (t) => t.type === "expense" && t.localDate.startsWith(state.monthPrefix)
  );

  const expenseMap = new Map<string, number>();
  for (const tx of monthExpenses) {
    expenseMap.set(tx.category, (expenseMap.get(tx.category) ?? 0) + tx.amountIdr);
  }

  const spendingCategories: KindySpendingCategory[] =
    expenseMap.size > 0
      ? Array.from(expenseMap.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([catName, amt], idx) => ({
            id: catName,
            name: catName,
            amount: amt,
            color: RING_PALETTE[idx % RING_PALETTE.length],
          }))
      : state.pockets
          .filter((p) => p.balanceIdr > 0)
          .map((p, idx) => ({
            id: p.id,
            name: p.name,
            amount: p.balanceIdr,
            color: RING_PALETTE[idx % RING_PALETTE.length],
          }));

  const showingExpenseRing = expenseMap.size > 0;

  return (
    <div className="space-y-6">
      <KindyPageHeader
        eyebrow="keuangan pribadi"
        title="Wallet"
        subtitle="Catat pemasukan, pengeluaran, dan pindah saldo antar kantong tanpa ribet."
        actions={
          <>
            <button
              type="button"
              onClick={() => void handleTogglePrivacy()}
              aria-label={
                hideAmounts ? "Tampilkan nominal" : "Sembunyikan nominal"
              }
              className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F2033]"
            >
              {hideAmounts ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              <span>{hideAmounts ? "Tampilkan" : "Samarkan"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTxError(null);
                setTxFormOpen((p) => !p);
              }}
              className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C]"
            >
              <Plus className="h-4 w-4" />
              <span>Catat Transaksi</span>
            </button>
          </>
        }
      />

      {/* Summary Document Folders (Monthly report excludes internal transfer) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DocumentFolderCard
          compact
          backHex="#006BA0"
          flapHex="#C6E8F8"
          icon={<WalletIcon className="h-4 w-4 text-[#006BA0]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Total Saldo
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#0F2033]">
            {mask(state.totalBalanceIdr)}
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          backHex="#206B47"
          flapHex="#C6E8D6"
          icon={<ArrowDownLeft className="h-4 w-4 text-[#206B47]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#206B47]">
            Masuk ({state.monthPrefix})
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#206B47]">
            +{mask(state.monthIncomeIdr)}
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          backHex="#C96A32"
          flapHex="#FED6B8"
          icon={<ArrowUpRight className="h-4 w-4 text-[#94471E]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94471E]">
            Keluar ({state.monthPrefix})
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#0F2033]">
            -{mask(state.monthExpenseIdr)}
          </p>
        </DocumentFolderCard>
      </section>

      {/* Transaction Drawer */}
      <AnimatePresence>
        {txFormOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleCreateTx}
            className="space-y-4 rounded-[28px] border-2 border-[#0F2033] bg-[#FFFDF8] p-5 shadow-[0_5px_0_#0F2033]"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Catat Transaksi Baru
              </h2>
              <button
                type="button"
                onClick={() => setTxFormOpen(false)}
                aria-label="Tutup form"
                className="bento-interactive cursor-pointer rounded-full p-1.5 text-[#0F2033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {txError && (
              <p className="text-xs font-bold text-[#942929]">{txError}</p>
            )}

            {/* 3 Transaction Types */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "income", label: "Pemasukan", activeBg: "#C6E8D6" },
                  { id: "expense", label: "Pengeluaran", activeBg: "#FED6B8" },
                  { id: "transfer", label: "Transfer Kantong", activeBg: "#C6E8F8" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTxType(item.id)}
                  style={
                    txType === item.id
                      ? { backgroundColor: item.activeBg }
                      : undefined
                  }
                  className={cn(
                    "cursor-pointer rounded-full border-2 border-[#0F2033] px-3 py-2 text-xs font-bold text-[#0F2033] transition-all",
                    txType === item.id
                      ? "shadow-[0_3px_0_#0F2033]"
                      : "bg-[#F8FAFC] text-[#3C5269]"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Contoh: 50000"
                  className="kindy-input w-full px-3.5 py-2 font-mono text-sm font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                  {txType === "transfer" ? "Dari Kantong" : "Kantong"}
                </label>
                <select
                  value={pocketId}
                  onChange={(e) => setPocketId(e.target.value)}
                  className="kindy-input w-full px-3 py-2 text-xs font-bold"
                >
                  {state.pockets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {txType === "transfer" ? (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Ke Kantong
                  </label>
                  <select
                    value={toPocketId}
                    onChange={(e) => setToPocketId(e.target.value)}
                    className="kindy-input w-full px-3 py-2 text-xs font-bold"
                  >
                    {state.pockets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="kindy-input w-full px-3 py-2 text-xs font-bold"
                  >
                    {WALLET_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="kindy-input w-full px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
            </div>

            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan singkat transaksi (opsional)"
              className="kindy-input w-full px-4 py-2 text-xs font-medium"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTxFormOpen(false)}
                className="bento-interactive cursor-pointer rounded-full bg-[#FBF7F0] px-4 py-2 text-xs font-bold text-[#3C5269]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingTx}
                className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#0F2033] px-5 py-2 text-xs font-bold text-[#FEE88C]"
              >
                {savingTx && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Simpan Transaksi</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Pockets Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
            Kantong Tabungan ({state.pockets.length})
          </h2>
          <button
            type="button"
            onClick={() => setPocketFormOpen((p) => !p)}
            className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FEE88C] px-3.5 py-1.5 text-xs font-bold text-[#0F2033]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Kantong</span>
          </button>
        </div>

        {pocketError && (
          <p className="text-xs font-medium text-[var(--semantic-expense)]">
            {pocketError}
          </p>
        )}

        {pocketFormOpen && (
          <form
            onSubmit={handleCreatePocket}
            className="flex flex-wrap items-center gap-2.5 rounded-[24px] border-2 border-[#0F2033] bg-[#FFFDF8] p-4 shadow-[0_4px_0_#0F2033]"
          >
            <input
              type="text"
              required
              maxLength={60}
              value={pocketName}
              onChange={(e) => setPocketName(e.target.value)}
              placeholder="Nama kantong (mis. Beli Buku)"
              className="kindy-input min-w-[160px] flex-1 px-3 py-2 text-xs font-bold"
            />
            <input
              type="number"
              min={0}
              value={pocketTarget}
              onChange={(e) => setPocketTarget(e.target.value)}
              placeholder="Target Rp (opsional)"
              className="kindy-input w-40 px-3 py-2 font-mono text-xs font-bold"
            />
            <div className="flex items-center gap-1">
              {POCKET_COLORS.map((c) => (
                <button
                  key={c.token}
                  type="button"
                  onClick={() => setPocketColor(c.token)}
                  style={{ backgroundColor: c.css }}
                  aria-label={`Warna ${c.label}`}
                  className={cn(
                    "h-6 w-6 cursor-pointer rounded-full border-2 border-[#0F2033]",
                    pocketColor === c.token
                      ? "ring-2 ring-[#0F2033] ring-offset-1"
                      : "opacity-80 hover:opacity-100"
                  )}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={savingPocket}
              className="kindy-pill-btn cursor-pointer bg-[#FEE88C] px-4 py-2 text-xs font-bold text-[#0F2033]"
            >
              Buat
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {state.pockets.map((p) => {
            const pct =
              p.targetAmountIdr && p.targetAmountIdr > 0
                ? Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round((p.balanceIdr / p.targetAmountIdr) * 100)
                    )
                  )
                : null;
            return (
              <div
                key={p.id}
                style={{ backgroundColor: pocketBgCss(p.colorToken) }}
                className="flex flex-col justify-between rounded-[28px] border-2 border-[#0F2033] p-4 shadow-[0_5px_0_#0F2033]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC]">
                      <WalletIcon className="h-3.5 w-3.5 text-[#0F2033]" />
                    </span>
                    <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                      {p.name}
                    </span>
                  </div>
                  {!p.isDefault && (
                    <button
                      type="button"
                      onClick={() => void handleDeletePocket(p.id)}
                      aria-label={`Hapus ${p.name}`}
                      className="cursor-pointer rounded-full p-1 text-[#942929] hover:bg-[#F8FAFC]/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <p className="font-mono text-lg font-extrabold tabular-nums text-[#0F2033]">
                    {mask(p.balanceIdr)}
                  </p>
                  {p.targetAmountIdr && pct !== null && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between font-mono text-[10px] font-bold tabular-nums text-[#0F2033]/75">
                        <span>Target {mask(p.targetAmountIdr)}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] p-0.5">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#006BA0]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Spending Ring Activity + Transactions Ledger */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SpendingRingCard
            title={
              showingExpenseRing
                ? `Aktivitas Pengeluaran (${state.monthPrefix})`
                : "Sebaran Saldo Kantong"
            }
            subtitle={
              showingExpenseRing
                ? "Putar cincin atau pilih kategori untuk cek porsi pengeluaranmu."
                : "Belum ada pengeluaran bulan ini—menampilkan porsi saldo tiap kantong."
            }
            categories={spendingCategories}
            hideAmounts={hideAmounts}
            darkCard
            className="h-full"
          />
        </div>

        {/* Transactions Ledger */}
        <section className="space-y-4 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
            Riwayat Transaksi
          </h2>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "income", label: "Pemasukan" },
                { id: "expense", label: "Pengeluaran" },
                { id: "transfer", label: "Transfer" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTxFilter(f.id)}
                className={cn(
                  "cursor-pointer rounded-full border-[1.5px] px-3 py-1 font-bold transition-colors",
                  txFilter === f.id
                    ? "border-[#0F2033] bg-[#FEE88C] text-[#0F2033]"
                    : "border-[#0F2033]/25 bg-[#FBF7F0] text-[#3C5269]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {visibleTx.length === 0 ? (
          <p className="py-4 text-center text-xs text-text-secondary">
            Belum ada catatan transaksi di filter ini.
          </p>
        ) : (
            <ul className="divide-y-2 divide-[#0F2033]/10">
              {visibleTx.map((tx) => {
                const sourceName = pocketNameById.get(tx.pocketId) ?? "Kantong";
                const destName = tx.toPocketId
                  ? pocketNameById.get(tx.toPocketId) ?? "Kantong"
                  : null;

                const semanticColor =
                  tx.type === "income"
                    ? "var(--semantic-income)"
                    : tx.type === "expense"
                      ? "var(--semantic-expense)"
                      : "var(--semantic-transfer)";

                const iconBg =
                  tx.type === "income"
                    ? "#C6E8D6"
                    : tx.type === "expense"
                      ? "#FED6B8"
                      : "#C6E8F8";

                const sign =
                  tx.type === "income" ? "+" : tx.type === "expense" ? "-" : "";

                const Icon =
                  tx.type === "income"
                    ? ArrowDownLeft
                    : tx.type === "expense"
                      ? ArrowUpRight
                      : ArrowLeftRight;

                return (
                  <li
                    key={tx.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        style={{ color: semanticColor, backgroundColor: iconBg }}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#0F2033]"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0F2033]">
                          {tx.type === "transfer" && destName
                            ? `${sourceName} → ${destName}`
                            : `${tx.category} (${sourceName})`}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[#3C5269]">
                          <span className="font-mono tabular-nums">
                            {tx.localDate}
                          </span>
                          {tx.note ? ` · ${tx.note}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        style={{ color: semanticColor }}
                        className="font-mono text-sm font-extrabold tabular-nums"
                      >
                        {sign}
                        {mask(tx.amountIdr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTx(tx.id)}
                        aria-label="Hapus transaksi"
                        className="cursor-pointer rounded-full p-1 text-[#3C5269] hover:bg-[#F6C6C6] hover:text-[#942929]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
        )}
        </section>
      </div>
    </div>
  );
}
