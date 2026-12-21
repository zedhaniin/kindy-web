import Link from "next/link";
import { HelpCircle, Sparkles } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { KindyLogo } from "@/components/brand/KindyLogo";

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
        <Link href="/dashboard" className="flex items-center gap-3">
          <KindyLogo size="sm" />
          <span className="hidden md:inline-block rounded-lg border border-stage-950/20 bg-surface-variant px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
            Ruang Aman {userName}
          </span>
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
