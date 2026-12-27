"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

const GOOGLE_ERROR_COPY: Record<string, string> = {
  google_not_configured:
    "Login Google belum aktif di server ini. Gunakan email & password ya.",
  google_state_invalid: "Sesi login Google kedaluwarsa. Coba klik lagi ya.",
  google_token_failed: "Gagal menghubungkan ke Google. Coba lagi sebentar.",
  google_profile_failed: "Gagal membaca profil Google kamu.",
  google_callback_failed: "Terjadi kendala saat login dengan Google.",
};

export function LoginForm({
  redirectPath,
  googleEnabled = false,
  initialError,
}: {
  redirectPath?: string;
  googleEnabled?: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError ? GOOGLE_ERROR_COPY[initialError] ?? null : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.needsVerification && data.email) {
          router.push(
            `/verify-otp?email=${encodeURIComponent(data.email)}`
          );
          return;
        }
        setError(data.message || "Email atau password belum sesuai.");
        setLoading(false);
        return;
      }

      const target =
        redirectPath && redirectPath.startsWith("/")
          ? redirectPath
          : data.redirectTo || "/home";
      router.push(target);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba beberapa saat lagi ya.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-bg-surface">
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Masuk
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Masuk ke ruang tenang Kindy kamu.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-angry-fg)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--semantic-expense)]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-text-secondary"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="min-h-[46px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-3 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-text-secondary"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="min-h-[46px] w-full rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-3 pr-11 text-sm leading-normal text-text-primary shadow-[2px_3px_0_var(--neo-shadow)] placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer select-none items-center gap-2 text-text-secondary">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border border-[var(--border-ui)] accent-[var(--brand-primary)]"
            />
            <span>Ingat saya</span>
          </label>
          <Link
            href="/forgot-password"
            className="font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Lupa Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#64B8E8] dark:text-[#0F2033]"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? "Memproses..." : "Masuk"}</span>
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-text-secondary">
        <span className="h-px flex-1 bg-[var(--border-soft)]" />
        <span>atau</span>
        <span className="h-px flex-1 bg-[var(--border-soft)]" />
      </div>

      {googleEnabled ? (
        <a
          href="/api/auth/google"
          className="bento-interactive inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-ui)] px-4 py-3 text-sm font-semibold text-text-primary"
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
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-bg-sunken px-4 py-3 text-xs font-medium text-text-secondary opacity-70"
        >
          <span>Lanjut dengan Google (Belum Dikonfigurasi)</span>
        </button>
      )}

      {/* Shown on mobile only; desktop uses the split-card switch button */}
      <p className="mt-5 text-center text-xs text-text-secondary lg:hidden">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          Daftar Akun
        </Link>
      </p>
    </div>
  );
}
