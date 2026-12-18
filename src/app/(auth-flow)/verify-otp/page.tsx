"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { CodeSlots } from "@/components/reactbits/CodeSlots";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const isDevMode = searchParams.get("dev") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    isDevMode
      ? "SMTP belum dikonfigurasi di .env.local — lihat kode OTP 6 digit di terminal Next.js ya!"
      : null
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function submitCode(otpCode: string) {
    if (!email.trim() || otpCode.length < 6) {
      setError("Isi email dan 6 digit kode OTP dulu ya.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Kode OTP belum tepat.");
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
    if (!email.trim() || cooldown > 0) return;
    setError(null);
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "verify_email" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal kirim ulang kode.");
      } else {
        setNotice(data.message);
        setCooldown(30);
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white neo-dots px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] border-2 border-stage-950/75 bg-white p-7 sm:p-9 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Image
              src="/images/kindy-logo.svg"
              alt="Kindy"
              width={36}
              height={36}
              className="rounded-xl border-2 border-stage-950/75"
            />
            <span className="font-display text-xl font-black">Kindy</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint px-3 py-1 font-mono text-[11px] font-black">
            <MailCheck className="h-3.5 w-3.5" />
            OTP SMTP
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-stage-950">
          Cek Kotak Masukmu ✨
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          Masukkan 6 angka verifikasi yang kami kirim ke email kamu untuk mengaktifkan ruang aman Kindy.
        </p>

        {notice && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-3 text-xs font-bold text-stage-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_rgba(153,27,27,0.22)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitCode(code);
          }}
          className="mt-6 space-y-6"
        >
          <div>
            <label
              htmlFor="otp-email"
              className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
            >
              Email Kamu
            </label>
            <input
              id="otp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 text-sm font-bold text-stage-950 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-3 block text-center font-mono text-[11px] font-black uppercase tracking-wider text-stage-950">
              Kode OTP 6 Digit
            </span>
            <CodeSlots
              value={code}
              onChange={(val) => {
                setCode(val);
                if (error) setError(null);
              }}
              disabled={loading}
              hasError={Boolean(error)}
              onComplete={(full) => void submitCode(full)}
            />
          </div>

          <InteractiveHoverButton
            type="submit"
            disabled={loading || code.length < 6}
            variant="primary"
            className="w-full"
            showArrow={!loading}
            showDot={false}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <span>Verifikasi & Masuk</span>
            )}
          </InteractiveHoverButton>
        </form>

        <div className="mt-6 flex items-center justify-between border-t-2 border-dashed border-stage-950/15 pt-5 text-xs font-bold">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-stage-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Login</span>
          </Link>

          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="inline-flex cursor-pointer items-center gap-1.5 font-black text-blue-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
            <span>
              {cooldown > 0 ? `Kirim Ulang (${cooldown}s)` : "Kirim Ulang Kode"}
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
        <div className="flex min-h-screen items-center justify-center bg-white neo-dots">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
