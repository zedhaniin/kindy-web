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
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden bg-bg-base text-text-primary antialiased lg:justify-center lg:px-6 lg:py-8">
      <PloppBackdropShapes variant="canvas" />

      {/* Mobile Header (Plopp-style calm top canvas) */}
      <header className="flex w-full max-w-md items-center justify-between gap-2 px-5 pt-5 pb-2 lg:hidden">
        <Link href="/" className="inline-flex items-center">
          <KindyLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Beranda</span>
          </Link>
          <Link
            href={isRegister ? "/login" : "/register"}
            className="rounded-full border border-[var(--border-ui)] bg-bg-surface px-3.5 py-1.5 text-xs font-semibold text-text-primary shadow-[var(--shadow-neu-up)]"
          >
            {isRegister ? "Masuk" : "Daftar Akun"}
          </Link>
        </div>
      </header>

      {/* Desktop Split-Card Container / Mobile Form Body */}
      <div className="relative w-full max-w-md px-5 py-3 lg:flex lg:min-h-[600px] lg:max-w-5xl lg:overflow-hidden lg:rounded-[28px] lg:border-2 lg:border-[var(--border-ui)] lg:bg-bg-surface lg:p-0 lg:shadow-[5px_6px_0_var(--neo-shadow)]">
        {/* Form Column */}
        <div
          className={`relative z-10 w-full rounded-3xl border-2 border-[var(--border-ui)] bg-bg-surface p-6 shadow-[var(--shadow-neu-up)] lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:rounded-none lg:border-0 lg:px-11 lg:py-9 lg:shadow-none lg:transition-transform lg:duration-500 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
          className={`hidden lg:block absolute -inset-y-[2px] left-0 z-20 w-1/2 overflow-hidden border-2 border-[var(--border-ui)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister
              ? "translate-x-full rounded-l-[4.5rem] bg-[var(--auth-register-panel)] text-[var(--auth-register-fg)]"
              : "translate-x-0 rounded-r-[4.5rem] bg-[var(--auth-login-panel)] text-[var(--auth-login-fg)]"
          }`}
        >
          <AuthVisualStage isRegister={isRegister} />
        </div>
      </div>

      {/* Mobile Bottom Plopp-Style Peeking Monster (dims/shrinks when viewport is short) */}
      <div className="pointer-events-none mt-2 flex w-full flex-col items-center overflow-hidden pt-1 transition-opacity lg:hidden [@media(max-height:700px)]:scale-90 [@media(max-height:700px)]:opacity-70 [@media(max-height:580px)]:hidden">
        <MoodPeekMonster
          mood={isRegister ? "calm" : null}
          size={176}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
