"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";

export function LandingNavbar({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <>
      {/* Minimalist Floating Top Pills (Video style: left pills, center icon, right pills) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-8 sm:pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          {/* Left Floating Pills */}
          <nav aria-label="Tautan info" className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <a
              href="#faq"
              className="rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
            >
              FAQ
            </a>
            <a
              href="#cerita"
              className="hidden rounded-full border-[1.5px] border-[#0F2033] bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:inline-flex sm:px-4"
            >
              TENTANG
            </a>
          </nav>

          {/* Center Floating Brand Mark */}
          <a
            href="#top"
            aria-label="Kindy — Kembali ke atas"
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] shadow-[0_6px_18px_-6px_rgba(15,32,51,0.22)] transition-transform hover:scale-105 active:scale-[0.95] sm:h-11 sm:w-11"
          >
            <KindyBrandMark size="sm" showWordmark={false} />
          </a>

          {/* Right Auth Pills (Light Mode Only on /) */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {isLoggedIn ? (
              <Link
                href="/home"
                className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
              >
                BUKA HOME
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
                >
                  MASUK
                </Link>
                <Link
                  href="/register"
                  className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
                >
                  GABUNG
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Bottom Sticky Floating CTA Pill (recreating floating App pill in video) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <Link
          href={isLoggedIn ? "/home" : "/register"}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#0F2033] bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C] shadow-[0_12px_28px_-8px_rgba(15,32,51,0.45)] transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <span>{isLoggedIn ? "Buka Ruang Kindy" : "Mulai Gratis Sekarang"}</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </div>
    </>
  );
}
