"use client";

import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function AuthVisualStage({
  isRegister = false,
}: {
  isRegister?: boolean;
}) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-10 pt-10 pb-0">
      {/* Top Brand */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center rounded-2xl border border-[var(--border-soft)] bg-bg-surface px-3.5 py-2 shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <KindyBrandMark size="sm" />
        </Link>
      </div>

      {/* Center Message + Toggle CTA */}
      <div className="my-auto flex flex-col items-start py-6">
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          {isRegister ? "Mulai Ruang Tenangmu" : "Selamat Datang Kembali"}
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-90">
          {isRegister
            ? "Satu tempat ringan buat ngenalin emosi, atur tugas, fokus belajar, dan rawat keseharianmu pelan-pelan."
            : "Nggak ada target yang menekan. Cek mood hari ini sebentar, lalu lanjutkan langkah kecilmu."}
        </p>

        <div className="mt-6">
          <Link
            href={isRegister ? "/login" : "/register"}
            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-5 py-3 text-sm font-semibold text-text-primary shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" />
            <span>{isRegister ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar Akun"}</span>
          </Link>
        </div>
      </div>

      {/* Bottom Edge Peeking Monster (no flicker SVG) */}
      <div className="pointer-events-none flex w-full justify-center">
        <MoodPeekMonster
          mood={isRegister ? "calm" : null}
          size={215}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
