"use client";

import { useState } from "react";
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
  Wifi,
} from "lucide-react";
import { IconTile } from "@/components/ui/IconTile";
import { KindyDatePicker, KindySelect } from "@/components/ui/KindyFormControls";
import { KindyModal } from "@/components/ui/KindyModal";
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
  {
    token: "brand-pastel",
    label: "Langit",
    css: "#8CCBF0",
    cardBg: "linear-gradient(140deg, #E9F6FE 0%, #B8E2FA 100%)",
    borderHex: "#52B3EC",
    lipHex: "#006BA0",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-calm-bg",
    label: "Putih",
    css: "#FCFEFF",
    cardBg: "linear-gradient(140deg, #FCFEFF 0%, #EBF4FC 100%)",
    borderHex: "#DCE6F0",
    lipHex: "#B8CCE0",
    chipBg: "#E4F5FE",
  },
  {
    token: "mood-happy-bg",
    label: "Cerah",
    css: "#C6E8F8",
    cardBg: "linear-gradient(140deg, #D6EFFC 0%, #8CCBF0 100%)",
    borderHex: "#4BA3D6",
    lipHex: "#006BA0",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-energized-bg",
    label: "Laut",
    css: "#52B3EC",
    cardBg: "linear-gradient(140deg, #7CC7EE 0%, #4BA3D6 100%)",
    borderHex: "#2B87C2",
    lipHex: "#005580",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-sad-bg",
    label: "Kabut",
    css: "#D6E2EE",
    cardBg: "linear-gradient(140deg, #F3F8FC 0%, #D6E2EE 100%)",
    borderHex: "#9EBBD4",
    lipHex: "#6E97B8",
    chipBg: "#FCFEFF",
  },
] as const;

function pocketCardTheme(token: string) {
  return POCKET_COLORS.find((c) => c.token === token) ?? POCKET_COLORS[0];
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
    "#2B87C2",
    "#52B3EC",
    "#7EBCE0",
    "#9ED4F4",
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
              className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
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
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>Catat Transaksi</span>
            </button>
          </>
        }
      />

      {/* Monthly Summary Cards (70/20/10 Borderless White Surface + Semantic IconTiles) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="kindy-surface-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269]">
              Total Saldo
            </p>
            <IconTile icon={WalletIcon} tone="sky" size="sm" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-[#0F2033]">
            {mask(state.totalBalanceIdr)}
          </p>
        </div>

        <div className="kindy-surface-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269]">
              Masuk ({state.monthPrefix})
            </p>
            <IconTile icon={ArrowDownLeft} tone="mint" size="sm" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-[#14532D]">
            +{mask(state.monthIncomeIdr)}
          </p>
        </div>

        <div className="kindy-surface-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269]">
              Keluar ({state.monthPrefix})
            </p>
            <IconTile icon={ArrowUpRight} tone="coral" size="sm" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-[#7F1D1D]">
            -{mask(state.monthExpenseIdr)}
          </p>
        </div>
      </section>

      {/* Transaction Pop-up Modal */}
      <KindyModal
        open={txFormOpen}
        onClose={() => setTxFormOpen(false)}
        title="Catat Transaksi Baru"
        subtitle="Catat pemasukan, pengeluaran, atau transfer saldo antar kantong."
      >
        <form onSubmit={handleCreateTx} className="space-y-4">
          {txError && (
            <p className="text-xs font-bold text-[#942929]">{txError}</p>
          )}

          {/* 3 Transaction Types */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  id: "income",
                  label: "Pemasukan",
                  activeClass: "duo-btn-mint",
                },
                {
                  id: "expense",
                  label: "Pengeluaran",
                  activeClass: "duo-btn-peach",
                },
                {
                  id: "transfer",
                  label: "Transfer",
                  activeClass: "duo-card-active text-[#004E75]",
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTxType(item.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-2 text-xs font-bold",
                  txType === item.id
                    ? item.activeClass
                    : "duo-btn-secondary text-[#3C5269]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                className="duo-input w-full px-3.5 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                Tanggal
              </label>
              <KindyDatePicker
                value={txDate}
                align="right"
                onChange={(val) => {
                  if (val) setTxDate(val);
                }}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                {txType === "transfer" ? "Dari Kantong" : "Kantong"}
              </label>
              <KindySelect
                value={pocketId}
                onChange={setPocketId}
                ariaLabel="Pilih kantong"
                options={state.pockets.map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
              />
            </div>

            {txType === "transfer" ? (
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                  Ke Kantong
                </label>
                <KindySelect
                  value={toPocketId}
                  onChange={setToPocketId}
                  align="right"
                  ariaLabel="Pilih kantong tujuan"
                  options={state.pockets.map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                  Kategori
                </label>
                <KindySelect
                  value={category}
                  onChange={setCategory}
                  align="right"
                  ariaLabel="Pilih kategori transaksi"
                  options={WALLET_CATEGORIES.map((c) => ({
                    value: c,
                    label: c,
                  }))}
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Catatan Transaksi
            </label>
            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan singkat transaksi (opsional)"
              className="duo-input w-full px-4 py-2 text-xs font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 border-t-2 border-[#EBF1F6] pt-3">
            <button
              type="button"
              onClick={() => setTxFormOpen(false)}
              className="duo-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingTx}
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:opacity-60"
            >
              {savingTx && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simpan Transaksi</span>
            </button>
          </div>
        </form>
      </KindyModal>

      {/* Pockets Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
            Kantong Tabungan ({state.pockets.length})
          </h2>
          <button
            type="button"
            onClick={() => setPocketFormOpen((p) => !p)}
            className="duo-btn-butter inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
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

        <KindyModal
          open={pocketFormOpen}
          onClose={() => setPocketFormOpen(false)}
          title="Tambah Kantong Baru"
          subtitle="Pisahkan budget atau tabungan ke kartu kantong pilihanmu."
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleCreatePocket} className="space-y-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                Nama Kantong
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={pocketName}
                onChange={(e) => setPocketName(e.target.value)}
                placeholder="Mis. Tabungan Liburan"
                className="duo-input w-full px-3.5 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                Target Nominal Rp (opsional)
              </label>
              <input
                type="number"
                min={0}
                value={pocketTarget}
                onChange={(e) => setPocketTarget(e.target.value)}
                placeholder="Contoh: 500000"
                className="duo-input w-full px-3.5 py-2 font-mono text-xs font-bold"
              />
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-bold text-[#3C5269]">
                Warna Kartu
              </p>
              <div className="flex items-center gap-2">
                {POCKET_COLORS.map((c) => (
                  <button
                    key={c.token}
                    type="button"
                    onClick={() => setPocketColor(c.token)}
                    style={{ backgroundColor: c.css }}
                    aria-label={`Warna ${c.label}`}
                    className={cn(
                      "h-7 w-7 cursor-pointer rounded-full border-2 border-[#7A94AC]",
                      pocketColor === c.token
                        ? "ring-2 ring-[#006BA0] ring-offset-2"
                        : "opacity-80 hover:opacity-100"
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t-2 border-[#EBF1F6] pt-3">
              <button
                type="button"
                onClick={() => setPocketFormOpen(false)}
                className="duo-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingPocket}
                className="duo-btn-butter cursor-pointer rounded-full px-5 py-2 text-xs font-bold disabled:opacity-60"
              >
                Buat Kartu
              </button>
            </div>
          </form>
        </KindyModal>

        {/* Credit-Card Styled Pockets */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {state.pockets.map((p, idx) => {
            const cardTheme = pocketCardTheme(p.colorToken);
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
                style={{
                  background: cardTheme.cardBg,
                  borderColor: cardTheme.borderHex,
                  borderBottomColor: cardTheme.lipHex,
                }}
                className="relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[24px] border-2 border-b-[4px] p-4.5 text-[#0F2033]"
              >
                {/* Decorative Soft Card Arcs */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-[#FCFEFF]/28"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-10 h-24 w-24 rounded-full bg-[#FCFEFF]/20"
                />

                {/* Top Row: EMV Metallic Chip + Contactless + Delete */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: cardTheme.chipBg }}
                      className="inline-flex h-6 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-[#0F2033]/35"
                    >
                      <span className="h-3.5 w-4 rounded-[3px] border border-[#0F2033]/25" />
                    </span>
                    <Wifi
                      aria-hidden="true"
                      className="h-4 w-4 rotate-90 text-[#0F2033]/55"
                    />
                  </div>

                  {!p.isDefault ? (
                    <button
                      type="button"
                      onClick={() => void handleDeletePocket(p.id)}
                      aria-label={`Hapus ${p.name}`}
                      className="cursor-pointer rounded-full p-1 text-[#942929] hover:bg-[#FCFEFF]/70"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="font-mono text-[9px] font-extrabold tracking-widest text-[#0F2033]/55">
                      KINDY CARD
                    </span>
                  )}
                </div>

                {/* Middle: Balance & Optional Target */}
                <div className="relative z-10 my-2.5">
                  <p className="font-mono text-xl font-extrabold tracking-tight tabular-nums text-[#0F2033]">
                    {mask(p.balanceIdr)}
                  </p>
                  {p.targetAmountIdr && pct !== null && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between font-mono text-[10px] font-bold tabular-nums text-[#0F2033]/75">
                        <span>Target {mask(p.targetAmountIdr)}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full border border-[#0F2033]/20 bg-[#FCFEFF]/90 p-0.5">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#006BA0]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Row: Pocket Name + Masked Card Digits */}
                <div className="relative z-10 flex items-end justify-between gap-2 border-t border-[#0F2033]/12 pt-2">
                  <span className="truncate font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                    {p.name}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] font-bold tracking-wider text-[#0F2033]/65 tabular-nums">
                    •••• {String(idx + 1).padStart(4, "0")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Spending Ring Activity (Bright Light Theme) + Transactions Ledger */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SpendingRingCard
            variant="soft"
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
            className="h-full"
          />
        </div>

        {/* Transactions Ledger */}
        <section className="kindy-surface-card space-y-4 p-5 lg:col-span-6">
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
                  "cursor-pointer rounded-full px-3 py-1 font-bold",
                  txFilter === f.id ? "duo-btn-gold" : "duo-btn-secondary"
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
            <ul className="kindy-grouped-list overflow-hidden border border-[#E6EEF5]">
              {visibleTx.map((tx) => {
                const sourceName = pocketNameById.get(tx.pocketId) ?? "Kantong";
                const destName = tx.toPocketId
                  ? pocketNameById.get(tx.toPocketId) ?? "Kantong"
                  : null;

                const semanticColor =
                  tx.type === "income"
                    ? "#14532D"
                    : tx.type === "expense"
                      ? "#7F1D1D"
                      : "#004E75";

                const tileTone =
                  tx.type === "income"
                    ? "mint"
                    : tx.type === "expense"
                      ? "coral"
                      : "sky";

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
                    className="flex flex-wrap items-center justify-between gap-3 bg-[#FCFEFF] px-3.5 py-3 text-xs transition-colors hover:bg-[#F7FAFD]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <IconTile icon={Icon} tone={tileTone} size="sm" />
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
                        className="cursor-pointer rounded-full p-1 text-[#3C5269] hover:bg-[#FCEAEA] hover:text-[#7F1D1D]"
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
