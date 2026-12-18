"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== passwordConfirmation) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, passwordConfirmation }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Pendaftaran gagal.");
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || "/verify-otp");
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-black tracking-tight text-stage-950">
          Membuat Akun
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-slate-600">
          Buat akun baru untuk mengakses seluruh fitur Kindy.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 shadow-[3px_3px_0px_rgba(153,27,27,0.22)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Sheren Olivia"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white py-3 pl-10 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-red-500 focus:shadow-[4px_4px_0px_rgba(239,68,68,0.25)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Email Aktif
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white py-3 pl-10 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-red-500 focus:shadow-[4px_4px_0px_rgba(239,68,68,0.25)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Password (Min. 8 Karakter)
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white py-3 pl-10 pr-11 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-red-500 focus:shadow-[4px_4px_0px_rgba(239,68,68,0.25)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Tampilkan password"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-stage-950"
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
            htmlFor="passwordConfirmation"
            className="mb-1.5 block font-mono text-[11px] font-black uppercase tracking-wider text-stage-950"
          >
            Konfirmasi Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stage-950" />
            <input
              id="passwordConfirmation"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Ulangi password"
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white py-3 pl-10 pr-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] focus:-translate-y-0.5 focus:border-red-500 focus:shadow-[4px_4px_0px_rgba(239,68,68,0.25)] focus:outline-none"
            />
          </div>
        </div>

        <InteractiveHoverButton
          type="submit"
          disabled={loading}
          variant="red"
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
            <span>Daftar Sekarang</span>
          )}
        </InteractiveHoverButton>
      </form>

      <p className="mt-7 text-center text-xs font-bold text-slate-600">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-black text-blue-600 underline underline-offset-2 hover:text-blue-700"
        >
          Masuk di sini
        </Link>
      </p>
    </motion.div>
  );
}
