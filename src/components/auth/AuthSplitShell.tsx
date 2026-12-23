"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { AuthVisualStage } from "@/components/auth/AuthVisualStage";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between bg-bg-base text-text-primary antialiased lg:justify-center lg:px-6 lg:py-8">
      {/* Mobile Header (Plopp-style calm top canvas) */}
      <header className="flex w-full items-center justify-between px-5 pt-6 pb-2 lg:hidden">
        <Link href="/" className="inline-flex items-center">
          <KindyBrandMark size="sm" />
        </Link>
        <Link
          href={isRegister ? "/login" : "/register"}
          className="rounded-full border border-[var(--border-ui)] bg-bg-surface px-3.5 py-1.5 text-xs font-semibold text-text-primary shadow-[var(--shadow-neu-up)]"
        >
          {isRegister ? "Masuk" : "Daftar Akun"}
        </Link>
      </header>

      {/* Desktop Split-Card Container / Mobile Form Body */}
      <div className="relative w-full max-w-md px-5 py-4 lg:flex lg:min-h-[580px] lg:max-w-5xl lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-[var(--border-soft)] lg:bg-bg-surface lg:p-0 lg:shadow-[var(--shadow-neu-up)]">
        {/* Form Column */}
        <div
          className={`relative z-10 w-full rounded-3xl border border-[var(--border-soft)] bg-bg-surface p-6 shadow-[var(--shadow-neu-up)] lg:flex lg:w-1/2 lg:items-center lg:justify-center lg:rounded-none lg:border-0 lg:p-11 lg:shadow-none lg:transition-transform lg:duration-500 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? "lg:translate-x-0" : "lg:translate-x-full"
          }`}
        >
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-md"
          >
            {children}
          </motion.div>
        </div>

        {/* Desktop Sliding Curtain Overlay */}
        <div
          className={`hidden lg:block absolute inset-y-0 left-0 z-20 w-1/2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister
              ? "translate-x-full rounded-l-[4.5rem] bg-[var(--auth-register-panel)] text-[var(--auth-register-fg)]"
              : "translate-x-0 rounded-r-[4.5rem] bg-[var(--auth-login-panel)] text-[var(--auth-login-fg)]"
          }`}
        >
          <AuthVisualStage isRegister={isRegister} />
        </div>
      </div>

      {/* Desktop Back Link */}
      <div className="mt-6 hidden text-center lg:block">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-ui)] bg-bg-surface px-4 py-2 text-xs font-semibold text-text-secondary shadow-[var(--shadow-neu-up)] transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      {/* Mobile Bottom Plopp-Style Peeking Monster */}
      <div className="pointer-events-none mt-4 flex w-full flex-col items-center overflow-hidden pt-2 lg:hidden">
        <MoodPeekMonster
          mood={isRegister ? "calm" : null}
          size={190}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
