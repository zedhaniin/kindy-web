"use client";

import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { KindyLogo } from "@/components/brand/KindyBrandMark";
import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function AuthVisualStage({
  isRegister = false,
}: {
  isRegister?: boolean;
}) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-10 pt-9 pb-0">
      <PloppBackdropShapes variant={isRegister ? "sage" : "blue"} />

      {/* Top Brand (Soft Neo-Brutalist pill badge) */}
      <div className="relative z-10 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 shadow-[3px_4px_0_rgba(15,32,51,0.22)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5"
        >
          <KindyLogo size="sm" />
        </Link>
      </div>

      {/* Center Message + Switch CTA (clean, without extra trust chips on Register) */}
      <div className="relative z-10 my-auto flex flex-col items-start py-4">
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          {isRegister ? "Mulai Ruang Tenangmu" : "Selamat Datang Kembali"}
        </h2>
        <p className="mt-2.5 max-w-sm text-sm leading-relaxed opacity-90">
          {isRegister
            ? "Satu tempat ringan buat ngenalin emosi, atur tugas, fokus belajar, dan rawat keseharianmu pelan-pelan."
            : "Nggak ada target yang menekan. Cek mood hari ini sebentar, lalu lanjutkan langkah kecilmu."}
        </p>

        <div className="mt-5">
          <Link
            href={isRegister ? "/login" : "/register"}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-5 py-3 text-sm font-semibold text-text-primary shadow-[3px_4px_0_rgba(15,32,51,0.24)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" />
            <span>
              {isRegister
                ? "Sudah punya akun? Masuk"
                : "Belum punya akun? Daftar Akun"}
            </span>
          </Link>
        </div>
      </div>

      {/* Bottom Edge Speech Bubble with pointer tail + Peeking/Greeting 2D Monster */}
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center">
        <div className="mb-3 flex w-full justify-end pr-8">
          <KindySpeechBubble align="right" className="max-w-[260px]">
            <p className="text-xs font-semibold leading-snug text-text-primary">
              {isRegister
                ? "Pelan-pelan bareng aku, nggak ada yang ngejar."
                : "Haii! Seneng lihat kamu mampir lagi hari ini!"}
            </p>
          </KindySpeechBubble>
        </div>
        <MoodPeekMonster
          mood={isRegister ? "calm" : null}
          waving={!isRegister}
          outlined
          size={208}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
