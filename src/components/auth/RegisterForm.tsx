"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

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
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Daftar Akun
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Bikin akunmu dan mulai langkah kecil yang tenang.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-medium text-[var(--mood-angry-fg)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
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
            placeholder="Contoh: Zed Haniin Waafi"
            className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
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
            className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Password (min. 8 karakter)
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
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 pr-11 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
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
            className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/25"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#64B8E8] dark:text-[#0F2033]"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? "Mengirim OTP..." : "Daftar Akun"}</span>
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs text-text-secondary">
            <span className="h-px flex-1 bg-[var(--border-soft)]" />
            <span>atau</span>
            <span className="h-px flex-1 bg-[var(--border-soft)]" />
          </div>
          <a
            href="/api/auth/google"
            className="bento-interactive inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-semibold text-text-primary"
          >
            <span>Lanjut dengan Google</span>
          </a>
        </>
      )}

      <p className="mt-4 text-center text-xs text-text-secondary">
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
