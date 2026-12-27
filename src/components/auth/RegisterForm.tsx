"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function RegisterForm({
  googleEnabled = false,
}: {
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMinLen = password.length >= 8;
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Konfirmasi password belum cocok nih.");
      return;
    }

    setLoading(true);
    try {
      const detectedTz =
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone
          : "Asia/Jakarta";

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          timezone: detectedTz,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Pendaftaran gagal. Coba cek data lagi ya.");
        setLoading(false);
        return;
      }

      const qs = new URLSearchParams({
        email: data.email || email,
        ...(data.devMode ? { dev: "1" } : {}),
      });
      router.push(`/verify-otp?${qs.toString()}`);
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-bg-surface">
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Daftar Akun
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Bikin akunmu dan mulai langkah kecil yang tenang.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-angry-fg)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--semantic-expense)]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Nama Lengkap
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contoh: Raka Pratama"
            className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 pr-11 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-text-secondary hover:bg-bg-sunken hover:text-text-primary"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Konfirmasi Password
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ketik ulang password"
            className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
          />

          {/* Inline password requirement indicator */}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px]">
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium transition-colors",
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
                "inline-flex items-center gap-1 font-medium transition-colors",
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
          disabled={loading}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-5 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#64B8E8] dark:text-[#0F2033]"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? "Mengirim OTP..." : "Daftar Akun"}</span>
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-text-secondary">
        <span className="h-px flex-1 bg-[var(--border-soft)]" />
        <span>atau</span>
        <span className="h-px flex-1 bg-[var(--border-soft)]" />
      </div>

      {googleEnabled ? (
        <a
          href="/api/auth/google"
          className="bento-interactive inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-ui)] px-4 py-2.5 text-sm font-semibold text-text-primary"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Lanjut dengan Google</span>
        </a>
      ) : (
        <button
          type="button"
          disabled
          title="Tambahkan GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET di .env.local untuk mengaktifkan"
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-bg-sunken px-4 py-2.5 text-xs font-medium text-text-secondary opacity-70"
        >
          <span>Lanjut dengan Google (Belum Dikonfigurasi)</span>
        </button>
      )}

      {/* Shown on mobile only; desktop uses the split-card switch button */}
      <p className="mt-4 text-center text-xs text-text-secondary lg:hidden">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
