"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export function LoginForm({ redirectPath }: { redirectPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        if (data.requiresVerification && data.redirectTo) {
          router.push(data.redirectTo);
          return;
        }
        setError(data.message || "Email atau password salah.");
        setLoading(false);
        return;
      }

      const target =
        redirectPath && redirectPath.startsWith("/")
          ? redirectPath
          : data.redirectTo || "/dashboard";
      router.push(target);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba beberapa saat lagi.");
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <h2 className="font-display text-3xl font-black tracking-tight text-stage-950">
          Login
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-slate-600">
          Masuk ke akun Kindy kamu untuk melanjutkan.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_rgba(153,27,27,0.22)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contoh@email.com"
            className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 pr-11 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Tampilkan password"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-stage-950"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between">
          <label className="flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-2 border-stage-950/75 accent-blue-600"
            />
            <span className="text-xs font-bold text-slate-700">
              Ingat saya
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-extrabold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Lupa Password?
          </Link>
        </div>

        <InteractiveHoverButton
          type="submit"
          disabled={loading}
          variant="primary"
          className="mt-2 w-full"
          showArrow={!loading}
          showDot={false}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk ke Dasbor</span>
          )}
        </InteractiveHoverButton>
      </form>

      <p className="mt-7 text-center text-xs font-bold text-slate-600">
        Belum memiliki akun?{" "}
        <Link
          href="/register"
          className="font-black text-red-500 underline underline-offset-2 hover:text-red-600"
        >
          Daftar Sekarang
        </Link>
      </p>
    </div>
  );
}
