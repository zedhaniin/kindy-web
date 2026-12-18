"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { AuthVisualStage } from "@/components/auth/AuthVisualStage";

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white neo-dots px-4 py-8 sm:px-6 lg:px-8 font-sans text-stage-950 antialiased">
      {/* Mobile Header */}
      <div className="mb-6 flex w-full max-w-5xl items-center justify-between lg:hidden">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border-2 border-stage-950/75 bg-white p-0.5 transition-all group-hover:-translate-y-0.5 group-hover:shadow-[3px_3px_0px_rgba(30,32,48,0.16)]">
            <Image
              src="/images/kindy-logo.svg"
              alt="Kindy"
              width={36}
              height={36}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>
          <span className="font-display text-xl font-black tracking-tight text-stage-950">
            Kindy
          </span>
        </Link>
      </div>

      {/* Centered Split-Card Container with Sliding Curved Purple Curtain */}
      <div className="relative flex min-h-[580px] w-full max-w-5xl overflow-hidden rounded-[2.25rem] border-2 border-stage-950/75 bg-white transition-shadow duration-200 hover:shadow-[6px_6px_0px_rgba(30,32,48,0.15)]">
        {/* Sliding Form Column (Desktop: starts right on Login, slides left on Register) */}
        <div
          className={`relative z-10 flex w-full lg:w-1/2 items-center justify-center bg-white p-7 sm:p-12 transition-transform duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform ${
            isRegister ? "lg:translate-x-0" : "lg:translate-x-full"
          }`}
        >
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28, delay: 0.14 }}
            className="w-full max-w-md"
          >
            {children}
          </motion.div>
        </div>

        {/* Sliding Curved Curtain Overlay (Desktop: Blue on Login, Red on Register) */}
        <div
          className={`hidden lg:block absolute inset-y-0 left-0 z-30 w-1/2 transition-all duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform ${
            isRegister
              ? "translate-x-full rounded-l-[5.5rem] border-l-2 border-stage-950/75 bg-red-500"
              : "translate-x-0 rounded-r-[5.5rem] border-r-2 border-stage-950/75 bg-blue-600"
          }`}
        >
          <AuthVisualStage isRegister={isRegister} />
        </div>
      </div>

      {/* Bottom Back to Home */}
      <div className="mt-7 text-center">
        <Link
          href="/"
          className={`inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-white px-4 py-2 text-xs font-extrabold text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_rgba(30,32,48,0.16)] ${
            isRegister ? "hover:bg-red-100" : "hover:bg-blue-100"
          }`}
        >
          <ArrowLeft
            className={`h-3.5 w-3.5 ${
              isRegister ? "text-red-500" : "text-blue-600"
            }`}
          />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
