import Image from "next/image";
import Link from "next/link";
import { HelpCircle, Sparkles } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";

export function AppTopBar({
  userName,
  sparksBalance,
}: {
  userName: string;
  sparksBalance: number;
}) {
  return (
    <header className="sticky top-3 z-30 mx-auto w-full max-w-6xl px-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-stage-950/75 bg-white/95 px-4 py-2.5 backdrop-blur-md shadow-[4px_4px_0px_rgba(30,32,48,0.15)]">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <Image
            src="/images/kindy-logo.svg"
            alt="Kindy"
            width={36}
            height={36}
            className="rounded-xl border-2 border-stage-950/75"
          />
          <div className="leading-tight">
            <span className="block font-display text-lg font-black tracking-tight text-stage-950">
              Kindy
            </span>
            <span className="hidden sm:block font-mono text-[10px] font-bold text-slate-500">
              Ruang Aman {userName}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/cards"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 font-mono text-xs font-black text-stage-950 transition-transform hover:-translate-y-0.5 shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{sparksBalance} Sparks</span>
          </Link>

          <Link
            href="/onboarding?tour=1"
            title="Cara Pakai Kindy"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sky px-3 py-1.5 text-xs font-black text-stage-950 transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Panduan</span>
          </Link>

          <div className="hidden sm:block">
            <LogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
