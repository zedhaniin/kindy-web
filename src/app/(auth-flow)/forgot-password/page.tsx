"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { AuthFlowShell } from "@/components/auth/AuthFlowShell";
import { CodeSlots } from "@/components/reactbits/CodeSlots";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengirim kode.");
        if (data.cooldownSeconds) setCooldown(data.cooldownSeconds);
        setLoading(false);
        return;
      }
      setNotice(
        data.devMode
          ? "Kode reset 6 digit dicetak ke terminal Next.js."
          : data.message
      );
      setCooldown(data.cooldownSeconds ?? 60);
      setStep("reset");
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru belum cocok.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          email,
          code,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Reset password gagal.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/login");
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  const currentStepNum = step === "request" ? 1 : 2;
  const hasMinLen = newPassword.length >= 8;
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  return (
    <AuthFlowShell
      mood={error ? "sad" : "calm"}
      monsterNote="Nggak apa-apa lupa, kita atur ulang pelan-pelan ya."
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3 py-1 font-mono text-[11px] font-semibold text-text-primary">
          <KeyRound className="h-3.5 w-3.5" />
          RESET PASSWORD
        </span>
      }
    >
      {/* 2-Step Progress Indicator */}
      <div className="mb-4 space-y-2">
        <div className="flex items-center justify-between font-mono text-[11px] font-semibold tabular-nums text-text-secondary">
          <span>Langkah {currentStepNum} dari 2</span>
          <span>
            {step === "request" ? "Kirim Kode OTP" : "Password Baru"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-1.5 rounded-full bg-[var(--brand-primary)]" />
          <div
            className={cn(
              "h-1.5 rounded-full transition-colors",
              step === "reset" ? "bg-[var(--brand-primary)]" : "bg-bg-sunken"
            )}
          />
        </div>
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-text-primary">
        {step === "request" ? "Lupa Password?" : "Buat Password Baru"}
      </h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        {step === "request"
          ? "Santai aja, masukkan emailmu dan kami kirimkan kode 6 digit untuk atur ulang password."
          : "Masukkan kode 6 digit dari emailmu lalu buat password baru (semua sesi lama akan otomatis keluar)."}
      </p>

      {notice && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--mood-happy-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-happy-fg)]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-angry-fg)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--semantic-expense)]" />
          <span>{error}</span>
        </div>
      )}

      {step === "request" ? (
        <form onSubmit={handleRequestCode} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-xs font-semibold text-text-secondary"
            >
              Email Terdaftar
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-3 text-sm leading-normal text-text-primary placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 disabled:opacity-55 dark:bg-[#64B8E8] dark:text-[#0F2033]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{loading ? "Mengirim..." : "Kirim Kode Reset"}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-text-secondary">
                Kode Reset 6 Digit
              </span>
              <button
                type="button"
                disabled={cooldown > 0}
                onClick={handleRequestCode}
                className="inline-flex cursor-pointer items-center gap-1 font-mono font-semibold tabular-nums text-[var(--brand-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className="h-3 w-3" />
                <span>
                  {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : "Kirim ulang"}
                </span>
              </button>
            </div>
            <CodeSlots
              value={code}
              onChange={setCode}
              disabled={loading}
              hasError={Boolean(error)}
            />
          </div>

          <div>
            <label
              htmlFor="new-pw"
              className="mb-1.5 block text-xs font-semibold text-text-secondary"
            >
              Password Baru
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-3 text-sm leading-normal text-text-primary placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-pw"
              className="mb-1.5 block text-xs font-semibold text-text-secondary"
            >
              Konfirmasi Password Baru
            </label>
            <input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-3 text-sm leading-normal text-text-primary placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium",
                  hasMinLen
                    ? "text-[var(--semantic-income)]"
                    : "text-text-secondary"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Min. 8 karakter</span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium",
                  passwordsMatch
                    ? "text-[var(--semantic-income)]"
                    : "text-text-secondary"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Konfirmasi cocok</span>
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 disabled:opacity-55 dark:bg-[#64B8E8] dark:text-[#0F2033]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {loading ? "Menyimpan..." : "Simpan Password Baru"}
            </span>
          </button>
        </form>
      )}

      <div className="mt-5 border-t border-[var(--border-soft)] pt-4">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Masuk</span>
        </Link>
      </div>
    </AuthFlowShell>
  );
}
