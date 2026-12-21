"use client";

import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { KindyLogo } from "@/components/brand/KindyLogo";
import { KindyPet } from "@/components/pets/KindyPet";

export function AuthVisualStage({
  isRegister = false,
}: {
  isRegister?: boolean;
}) {
  return (
    <div className="flex h-full w-full flex-col justify-between p-10 lg:p-12 text-white">
      {/* Top: Official KindyLogo Lockup on crisp card pill */}
      <div className="flex items-center">
        <Link
          href="/"
          className="inline-flex items-center rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2 shadow-[3px_4px_0px_rgba(30,32,48,0.18)] transition-transform duration-200 hover:-translate-y-0.5"
        >
          <KindyLogo size="sm" />
        </Link>
      </div>

      {/* Center: KindyPet Mascot + Title + Switch Route Button */}
      <div className="my-auto flex flex-col items-start py-6">
        <div className="mb-4 inline-flex items-center justify-center rounded-3xl border-2 border-stage-950/75 bg-[#FFFDF9] px-5 py-2 shadow-[4px_4px_0px_rgba(30,32,48,0.18)]">
          <div className="mascot-breathe">
            <KindyPet
              pet={isRegister ? "froggy" : "axolotl"}
              mood="happy"
              accessory={isRegister ? "scarf" : "clip"}
              variant="full"
              size={128}
            />
          </div>
        </div>

        <h2 className="font-display text-3xl xl:text-4xl font-black leading-tight tracking-tight text-white">
          {isRegister ? "Gabung Kindy" : "Selamat Datang Kembali"}
        </h2>

        <div className="mt-6">
          <Link
            href={isRegister ? "/login" : "/register"}
            className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-stage-950/75 bg-white px-6 py-3.5 text-sm font-black text-stage-950 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-stage-950 hover:text-white hover:shadow-[4px_4px_0px_rgba(30,32,48,0.18)] active:translate-x-0 active:translate-y-0 active:shadow-none"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" />
            <span>{isRegister ? "Login" : "Daftar Sekarang"}</span>
          </Link>
        </div>
      </div>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
