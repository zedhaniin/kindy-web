"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { Mascot } from "@/components/mascot/Mascot";
import { CodeSlots } from "@/components/reactbits/CodeSlots";

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const isDevMode = searchParams.get("dev") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialEmail ? 60 : 0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    isDevMode
      ? "Resend/SMTP belum diisi di .env.local — lihat kode OTP 6 digit di terminal server ya."
      : null
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function submitCode(otpCode: string) {
    if (!email.trim()) {
      setError("Masukkan alamat email yang kamu daftarkan dulu ya.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Kode OTP kurang tepat.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/onboarding");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setError("Isi email terlebih dahulu untuk kirim ulang OTP.");
      return;
    }
    setError(null);
    setNotice(null);
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), purpose: "verify_email" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengirim ulang kode.");
        if (data.cooldownSeconds) setCooldown(data.cooldownSeconds);
        return;
      }
      setNotice(
        data.devMode
          ? "Kode OTP baru dicetak di terminal server Next.js!"
          : data.message
      );
      setCooldown(data.cooldownSeconds ?? 60);
      setCode("");
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-bg-base px-4 py-10">
      <div className="bento-card w-full max-w-md rounded-3xl p-7 sm:p-9">
        <div className="mb-5 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <KindyBrandMark size="sm" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--mood-calm-fg)]">
            <MailCheck className="h-3.5 w-3.5" />
            VERIFIKASI OTP
          </span>
        </div>

        <div className="mb-3 flex justify-center">
          <Mascot pose="wave" size={96} float />
        </div>

        <h1 className="text-center text-2xl font-bold tracking-tight text-text-primary">
          Cek Kotak Masukmu
        </h1>
        <p className="mt-1.5 text-center text-sm text-text-secondary">
          Masukkan 6 angka verifikasi yang kami kirim ke email kamu (berlaku 10
          menit).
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
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-angry-fg)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitCode(code);
          }}
          className="mt-5 space-y-5"
        >
          <div>
            <label
              htmlFor="otp-email"
              className="mb-1.5 block text-xs font-semibold text-text-secondary"
            >
              Email Terdaftar
            </label>
            <input
              id="otp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-3 text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
            />
          </div>

          <div>
            <label className="mb-2.5 block text-center text-xs font-semibold text-text-secondary">
              Kode 6 Digit
            </label>
            <CodeSlots
              value={code}
              onChange={setCode}
              disabled={loading}
              hasError={Boolean(error)}
              onComplete={(completed) => {
                void submitCode(completed);
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#64B8E8] dark:text-[#0F2033]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{loading ? "Memverifikasi..." : "Verifikasi & Masuk"}</span>
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-soft)] pt-4 text-xs">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-medium text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Masuk</span>
          </Link>

          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[var(--brand-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
            />
            <span>
              {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : "Kirim Ulang OTP"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg-base text-sm text-text-secondary">
          Memuat halaman verifikasi...
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
