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

      {/* Top Brand pill badge */}
      <div className="relative z-10 flex items-center justify-between">
        <Link
          href="/"
          className="bento-interactive inline-flex items-center rounded-full bg-[#F8FAFC] px-3.5 py-1.5"
        >
          <KindyLogo size="sm" />
        </Link>
      </div>

      {/* Center Message + Switch CTA */}
      <div className="relative z-10 my-auto flex flex-col items-start py-4">
        <h2 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold leading-tight tracking-tight">
          {isRegister ? "Mulai Ruangmu Sendiri" : "Seneng Lihat Kamu Balik"}
        </h2>
        <p className="mt-2.5 max-w-sm text-sm font-medium leading-relaxed opacity-90">
          {isRegister
            ? "Satu tempat santai buat cek mood, atur tugas, timer fokus, catatan bebas, dan kelola habit harian."
            : "Nggak ada target yang maksa. Cek mood sebentar, lalu lanjut pelan-pelan hari ini."}
        </p>

        <div className="mt-5">
          <Link
            href={isRegister ? "/login" : "/register"}
            className="kindy-pill-btn inline-flex items-center gap-2 bg-[#FEE88C] px-5 py-3 text-sm font-bold text-[#0F2033]"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" />
            <span>
              {isRegister
                ? "Sudah punya akun? Masuk"
                : "Belum punya akun? Daftar"}
            </span>
          </Link>
        </div>
      </div>

      {/* Bottom Edge Speech Bubble + Peeking 2D Monster */}
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center">
        <div className="mb-3 flex w-full justify-end pr-8">
          <KindySpeechBubble align="right" className="max-w-[260px]">
            <p className="text-xs font-bold leading-snug text-[#0F2033]">
              {isRegister
                ? "Pelan-pelan aja bareng aku, nggak ada yang ngejar."
                : "Haii! Gimana kabarmu hari ini?"}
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
