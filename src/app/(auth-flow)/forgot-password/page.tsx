"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { CodeSlots } from "@/components/reactbits/CodeSlots";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
        setError(data.message || "Gagal meminta kode reset.");
        setLoading(false);
        return;
      }
      setNotice(data.message);
      setStep("reset");
      setLoading(false);
    } catch {
      setError("Gagal terhubung ke server.");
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
        setError(data.message || "Gagal memperbarui password.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/login");
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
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
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sky px-3 py-1 font-mono text-[11px] font-black">
            <KeyRound className="h-3.5 w-3.5" />
            RESET
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-stage-950">
          {step === "request" ? "Lupa Password?" : "Buat Password Baru"}
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          {step === "request"
            ? "Santai aja, masukkan emailmu dan kami kirimkan kode 6 digit untuk reset password."
            : "Masukkan kode 6 digit dari emailmu dan atur password baru."}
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

        {step === "request" ? (
          <form onSubmit={handleRequestCode} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
              >
                Alamat Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 text-sm font-bold text-stage-950 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
              />
            </div>

            <InteractiveHoverButton
              type="submit"
              disabled={loading}
              variant="primary"
              className="w-full"
              showArrow={!loading}
              showDot={false}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengirim...</span>
                </>
              ) : (
                <span>Kirim Kode Reset</span>
              )}
            </InteractiveHoverButton>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <span className="mb-2.5 block text-center font-mono text-[11px] font-black uppercase tracking-wider text-stage-950">
                Kode OTP 6 Digit
              </span>
              <CodeSlots
                value={code}
                onChange={setCode}
                disabled={loading}
                hasError={Boolean(error)}
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
              >
                Password Baru (Min. 8 Karakter)
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 text-sm font-bold text-stage-950 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
              >
                Ulangi Password Baru
              </label>
              <input
                id="confirm-new-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 text-sm font-bold text-stage-950 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
              />
            </div>

            <InteractiveHoverButton
              type="submit"
              disabled={loading || code.length < 6}
              variant="primary"
              className="mt-2 w-full"
              showArrow={!loading}
              showDot={false}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Password Baru</span>
              )}
            </InteractiveHoverButton>
          </form>
        )}

        <div className="mt-6 border-t-2 border-dashed border-stage-950/15 pt-5">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-stage-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
