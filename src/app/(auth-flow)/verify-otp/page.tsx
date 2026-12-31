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
import { AuthFlowShell } from "@/components/auth/AuthFlowShell";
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
    <AuthFlowShell
      mood={error ? "sad" : "calm"}
      monsterNote={
        error
          ? "Cek lagi 6 angkanya pelan-pelan ya."
          : "Sebentar lagi masuk ke ruang tenangmu!"
      }
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#5DA882] bg-[#C6E8D6] px-3 py-1 font-mono text-[11px] font-bold text-[#206B47]">
          <MailCheck className="h-3.5 w-3.5" />
          VERIFIKASI OTP
        </span>
      }
    >
      <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033]">
        Cek Kotak Masukmu
      </h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        Masukkan 6 angka verifikasi yang kami kirim ke email kamu (berlaku 10
        menit).
      </p>

      {notice && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border-2 border-[#CFA019] bg-[#FEE88C]/55 px-4 py-3 text-xs font-medium text-[#805B00]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border-2 border-[#D47A7A] border-b-[3px] border-b-[#AC5252] bg-[#F6C6C6] px-4 py-3 text-xs font-semibold text-[#7F1D1D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7F1D1D]" />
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
            className="duo-input min-h-[46px] w-full px-4 py-3 text-sm leading-normal placeholder:text-[#3C5269]/65"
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
          className="duo-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-55"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? "Memverifikasi..." : "Verifikasi & Masuk"}</span>
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between border-t border-[#DCE6F0] pt-4 text-xs">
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
          className="inline-flex cursor-pointer items-center gap-1.5 font-mono font-semibold tabular-nums text-[var(--brand-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
          />
          <span>
            {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : "Kirim Ulang OTP"}
          </span>
        </button>
      </div>
    </AuthFlowShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F6F9FC] text-sm text-[#3C5269]">
          Memuat halaman verifikasi...
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
