"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { KindyLogo } from "@/components/brand/KindyBrandMark";
import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType } from "@/db/schema";

/**
 * Unified Plopp-inspired wrapper shell for standalone auth-flow pages
 * (/verify-otp and /forgot-password) matching AuthSplitShell styling.
 */
export function AuthFlowShell({
  badge,
  mood = "calm",
  monsterNote,
  children,
}: {
  badge: React.ReactNode;
  mood?: MoodType | null;
  monsterNote?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden bg-bg-base px-4 pt-6 pb-0 text-text-primary antialiased sm:px-6">
      <PloppBackdropShapes variant="canvas" />

      <div className="my-auto w-full max-w-md py-4">
        <div className="rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-6 shadow-[0_6px_0_#0F2033] sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-full border-2 border-[#0F2033] bg-[#FBF7F0] px-2.5 py-1 shadow-[0_2px_0_#0F2033]"
            >
              <KindyLogo size="sm" />
            </Link>
            {badge}
          </div>

          <div className="mb-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3C5269] transition-colors hover:text-[#0F2033]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>

          {children}
        </div>
      </div>

      {/* Bottom peeking 2D monster (dims/shrinks cleanly on short mobile viewports) */}
      <div className="pointer-events-none flex w-full flex-col items-center overflow-hidden pt-2 transition-opacity [@media(max-height:700px)]:scale-90 [@media(max-height:700px)]:opacity-70 [@media(max-height:580px)]:hidden">
        {monsterNote && (
          <KindySpeechBubble align="center" className="mb-3">
            <p className="text-[11px] font-semibold text-text-primary">
              {monsterNote}
            </p>
          </KindySpeechBubble>
        )}
        <MoodPeekMonster mood={mood} outlined size={184} className="-mb-1" />
      </div>
    </div>
  );
}
