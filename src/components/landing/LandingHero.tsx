import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function LandingHero({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="bento-card relative rounded-[28px]">
      {/* Clipped background glow & Plopp ornaments inside rounded corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
      >
        <PloppBackdropShapes variant="closing" className="opacity-65" />
        <div className="absolute -bottom-16 right-4 h-72 w-72 rounded-full bg-[var(--brand-pastel)]/70 blur-2xl lg:right-10 lg:h-80 lg:w-80" />
      </div>

      <div className="relative z-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Clean Headline, Subtitle & CTAs */}
        <div className="flex flex-col justify-center space-y-5 p-6 pb-2 sm:p-10 sm:pb-4 lg:col-span-7 lg:py-12 lg:pr-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-ui)] bg-[var(--brand-pastel)] px-3.5 py-1 text-xs font-bold text-text-primary shadow-[2px_3px_0_var(--neo-shadow)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              100% Privat &amp; Tanpa Tekanan
            </span>
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl">
            Satu ruang{" "}
            <span className="inline-block -rotate-1 rounded-xl border-2 border-[var(--border-ui)] bg-[var(--accent-butter)] px-2.5 py-0.5 text-[var(--accent-butter-text)] shadow-[2px_3px_0_var(--neo-shadow)] motion-reduce:rotate-0">
              tenang
            </span>{" "}
            buat nemenin keseharianmu.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
            Kenali perasaanmu, atur tugas dan fokus belajar, tulis catatan aman, rawat kebiasaan sehat, serta kelola uang jajan tanpa leaderboard atau target yang bikin stres.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              {isLoggedIn ? "Buka Home" : "Mulai Gratis"}
            </Link>
            {!isLoggedIn && (
              <Link
                href="/login"
                className="bento-interactive rounded-2xl px-5 py-3.5 text-sm font-semibold text-text-primary"
              >
                Sudah punya akun? Masuk
              </Link>
            )}
          </div>
        </div>

        {/* Right: Large 2D Blue Monster peeking directly out of the main Hero card bottom */}
        <div className="relative flex flex-col items-center justify-end px-4 pt-2 pb-0 lg:col-span-5 lg:px-6 lg:pt-8">
          <div className="mb-3 flex w-full max-w-[340px] justify-end pr-2">
            <KindySpeechBubble align="right" className="max-w-[230px]">
              <p className="text-xs font-semibold leading-snug text-text-primary">
                Hai, aku Kindy! Yuk, mulai harimu pelan-pelan.
              </p>
            </KindySpeechBubble>
          </div>

          <MoodPeekMonster
            mood={null}
            size={340}
            outlined
            waving
            waveArcColor="#006BA0"
            className="h-auto w-[265px] sm:w-[310px] lg:w-[345px] -mb-[3px]"
          />
        </div>
      </div>
    </section>
  );
}
