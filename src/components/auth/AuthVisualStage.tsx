"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { MochiMascotWaving } from "@/components/mascot/MochiAssets";

export function AuthVisualStage({
  isRegister = false,
}: {
  isRegister?: boolean;
}) {
  return (
    <div className="flex h-full w-full flex-col justify-between p-10 lg:p-12 text-white">
      {/* Top: Simplified Logo + Name */}
      <div className="flex items-center">
        <Link
          href="/"
          className="group inline-flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-white p-1 transition-all group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[3px_4px_0px_rgba(30,32,48,0.18)]">
            <Image
              src="/images/kindy-logo.svg"
              alt="Kindy Logo"
              width={40}
              height={40}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <span className="font-display text-2xl font-black tracking-tight text-white">
            Kindy
          </span>
        </Link>
      </div>

      {/* Center: Title + Switch Route Button */}
      <div className="my-auto flex flex-col items-start py-6">
        <MochiMascotWaving className="mb-3 h-28 w-36 drop-shadow-sm" />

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
