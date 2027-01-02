"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { AuthVisualStage } from "@/components/auth/AuthVisualStage";
import { KindyLogo } from "@/components/brand/KindyBrandMark";
import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");

  return (
    <div className="kindy-app relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden bg-[#F6F9FC] text-[#0F2033] antialiased lg:justify-center lg:px-6 lg:py-8">
      <PloppBackdropShapes variant="canvas" />

      {/* Mobile Header */}
      <header className="flex w-full max-w-md items-center justify-between gap-2 px-5 pt-5 pb-2 lg:hidden">
        <Link
          href="/"
          className="duo-btn-secondary inline-flex items-center rounded-full px-3 py-1"
        >
          <KindyLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="duo-btn-secondary inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Beranda</span>
          </Link>
          <Link
            href={isRegister ? "/login" : "/register"}
            className="duo-btn-butter rounded-full px-3.5 py-1.5 text-xs font-bold"
          >
            {isRegister ? "Masuk" : "Daftar"}
          </Link>
        </div>
      </header>

      {/* Desktop Split-Card Container / Mobile Form Body */}
      <div className="relative w-full max-w-md px-5 py-3 lg:flex lg:min-h-[600px] lg:max-w-5xl lg:overflow-hidden lg:rounded-[32px] lg:border lg:border-[#D8E5F0] lg:bg-[#FCFEFF] lg:p-0 lg:shadow-[0_20px_50px_-16px_rgba(15,32,51,0.14)]">
        {/* Form Column */}
        <div
          className={`relative z-10 w-full rounded-[28px] border border-[#D8E5F0] bg-[#FCFEFF] p-6 shadow-[0_8px_24px_-12px_rgba(15,32,51,0.12)] lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:rounded-none lg:border-0 lg:bg-transparent lg:px-11 lg:py-9 lg:shadow-none lg:transition-transform lg:duration-500 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? "lg:translate-x-0" : "lg:translate-x-full"
          }`}
        >
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="mx-auto w-full max-w-md"
          >
            {/* Integrated Back-to-Home link inside card header on desktop */}
            <div className="mb-3 hidden lg:block">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
            {children}
          </motion.div>
        </div>

        {/* Desktop Sliding Curtain Overlay (cleanly inset-clipped inside rounded split-card) */}
        <div
          className={`hidden lg:block absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister
              ? "translate-x-full rounded-l-[4.5rem] border-l-2 border-[#5DA882] bg-[#C6E8D6] text-[#0F2033]"
              : "translate-x-0 rounded-r-[4.5rem] border-r-2 border-[#004E75] bg-[#006BA0] text-[#F8FAFC]"
          }`}
        >
          <AuthVisualStage isRegister={isRegister} />
        </div>
      </div>

      {/* Mobile Bottom Plopp-Style Peeking Monster (dims/shrinks when viewport is short) */}
      <div className="pointer-events-none mt-2 flex w-full flex-col items-center overflow-hidden pt-1 transition-opacity lg:hidden [@media(max-height:700px)]:scale-90 [@media(max-height:700px)]:opacity-70 [@media(max-height:580px)]:hidden">
        <MoodPeekMonster
          mood={isRegister ? "calm" : null}
          outlined
          size={176}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
