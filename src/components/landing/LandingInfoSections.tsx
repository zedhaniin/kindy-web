"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  Droplets,
  Layers,
  ShieldCheck,
  Smile,
  Sparkles,
  StickyNote,
  ThumbsUp,
  Timer,
} from "lucide-react";
import { DocumentFolderCard } from "@/components/ui/DocumentFolderCard";
import type { MoodType } from "@/db/schema";
import { FAQ_ITEMS, type FaqItem } from "@/lib/faq-data";
import { MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

const FAQ_VOTES_STORAGE_KEY = "kindy_faq_votes_v1";

function FaqHelpfulBar({
  item,
  voted,
  onVote,
}: {
  item: FaqItem;
  voted: "yes" | "no" | undefined;
  onVote: (faqKey: string, helpful: boolean) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F3F7FB] px-4 py-3"
    >
      <p className="text-xs font-semibold text-[#3C5269]">
        {voted
          ? "Makasih masukannya! Jawaban ini bakal terus kami rapikan."
          : "Apakah jawaban ini membantu?"}
      </p>

      {voted ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2033] bg-[#C6E8D6] px-3 py-1 text-[11px] font-bold text-[#206B47]">
          <ThumbsUp aria-hidden="true" className="h-3 w-3" />
          {voted === "yes" ? "Membantu" : "Perlu diperjelas"}
        </span>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onVote(item.key, true)}
            className="cursor-pointer rounded-full border border-[#0F2033] bg-[#F8FAFC] px-4 py-1 text-xs font-bold text-[#0F2033] transition-colors hover:bg-[#FEE88C]"
          >
            Ya
          </button>
          <button
            type="button"
            onClick={() => onVote(item.key, false)}
            className="cursor-pointer rounded-full border border-[#0F2033]/35 bg-[#F8FAFC] px-4 py-1 text-xs font-semibold text-[#3C5269] hover:border-[#0F2033] hover:text-[#0F2033]"
          >
            Tidak
          </button>
        </div>
      )}
    </div>
  );
}

/** Giant Sky-Blue Kindy Mascot Dome Wipe (00:24-00:29) -> Mission & Floating Doodles */
export function LandingAboutSections({ sharedMood }: { sharedMood: MoodType }) {
  const moodMeta = MOOD_MAP[sharedMood];

  return (
    <section
      id="cerita"
      className="scroll-mt-20 relative overflow-hidden bg-[#006BA0]"
    >
      {/* Massive Chunky Sky-Blue Kindy Mascot Dome rising across full screen */}
      <div className="relative pt-4 sm:pt-6">
        <div
          data-gsap-sky-dome
          className="relative -mx-[6%] flex min-h-[530px] flex-col justify-center overflow-hidden rounded-t-[50%_170px] border-t-2 border-[#0F2033] bg-[#8CCBF0] px-[8%] pt-16 pb-24 text-center sm:min-h-[600px] sm:rounded-t-[50%_230px] sm:pt-20 sm:pb-28"
        >
          {/* Kindy's chunky butter-yellow horns peeking playfully near the top dome curve */}
          <div
            data-gsap-dome-item
            aria-hidden="true"
            className="pointer-events-none mx-auto mb-3 flex w-full max-w-[240px] items-center justify-between px-3 sm:max-w-[280px]"
          >
            <span className="h-11 w-14 -rotate-12 rounded-t-full border-2 border-[#0F2033] bg-[#FEE88C] sm:h-12 sm:w-16" />
            <span className="h-11 w-14 rotate-12 rounded-t-full border-2 border-[#0F2033] bg-[#FEE88C] sm:h-12 sm:w-16" />
          </div>

          {/* Chunky giant friendly Kindy eyes & ω smile centered on the sky-blue dome */}
          <div
            data-gsap-dome-item
            aria-hidden="true"
            className="mx-auto flex flex-col items-center gap-2.5"
          >
            <div className="flex items-center gap-12 sm:gap-16">
              <span className="relative h-9 w-9 rounded-full bg-[#0F2033] sm:h-11 sm:w-11">
                <span className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full bg-[#F8FAFC]" />
              </span>
              <span className="relative h-9 w-9 rounded-full bg-[#0F2033] sm:h-11 sm:w-11">
                <span className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full bg-[#F8FAFC]" />
              </span>
            </div>
            <svg width="74" height="28" viewBox="0 0 62 24" fill="none">
              <path
                d="M8 7 Q20 22 31 8 Q42 22 54 7"
                stroke="#0F2033"
                strokeWidth="6.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Floating playful crisp Plus Jakarta Sans pills around edges (animated via GSAP) */}
          <span
            data-gsap-dome-pill
            aria-hidden="true"
            className="absolute left-[14%] top-36 hidden -rotate-6 items-center gap-1.5 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3.5 py-2 font-sans text-xs font-extrabold tracking-tight text-[#0F2033] shadow-[0_3px_0_#0F2033] lg:inline-flex"
          >
            <Droplets className="h-4 w-4 text-[#006BA0]" />
            Minum air!
          </span>
          <span
            data-gsap-dome-pill
            aria-hidden="true"
            className="absolute right-[14%] top-36 hidden rotate-6 items-center gap-1.5 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#C6E8D6] px-3.5 py-2 font-sans text-xs font-extrabold tracking-tight text-[#0F2033] shadow-[0_3px_0_#0F2033] lg:inline-flex"
          >
            <Timer className="h-4 w-4 text-[#206B47]" />
            15m fokus aja
          </span>
          <span
            data-gsap-dome-pill
            aria-hidden="true"
            className="absolute bottom-14 left-[13%] hidden rotate-3 items-center gap-1.5 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#FED6B8] px-3.5 py-2 font-sans text-xs font-extrabold tracking-tight text-[#0F2033] shadow-[0_3px_0_#0F2033] lg:inline-flex"
          >
            <StickyNote className="h-4 w-4 text-[#94471E]" />
            Catat bebas
          </span>
          <span
            data-gsap-dome-pill
            aria-hidden="true"
            className="absolute bottom-14 right-[13%] hidden -rotate-3 items-center gap-1.5 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3.5 py-2 font-sans text-xs font-extrabold tracking-tight text-[#0F2033] shadow-[0_3px_0_#0F2033] lg:inline-flex"
          >
            <Sparkles className="h-4 w-4 text-[#006BA0]" />
            Aman meski bolong
          </span>

          {/* Bold Mission Headline */}
          <h2
            data-gsap-dome-item
            className="mx-auto mt-8 max-w-3xl font-[family-name:var(--font-titan)] text-3xl leading-[1.06] tracking-tight text-[#0F2033] sm:text-5xl lg:text-[54px]"
          >
            KINDY DIBUAT BIAR BEBAN HARIANMU TERASA LEBIH ENTENG.
          </h2>
          <p
            data-gsap-dome-item
            className="mx-auto mt-4 max-w-md text-xs font-semibold leading-relaxed text-[#0F2033]/85 sm:text-sm"
          >
            Karena merawat kebiasaan &amp; suasana hati ({moodMeta.label}) nggak seharusnya jadi satu lagi daftar kewajiban yang bikin tertekan.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Editorial Story + Hollow Outline Word + Counter + Master-Detail FAQ + Butter Smile Dome Footer */
export function LandingClosingAndFaq({
  isLoggedIn,
  sharedMood,
}: {
  isLoggedIn: boolean;
  sharedMood: MoodType;
}) {
  const moodMeta = MOOD_MAP[sharedMood];
  const shouldReduceMotion = useReducedMotion();
  const [selectedKey, setSelectedKey] = useState<string | null>(
    FAQ_ITEMS[0].key
  );
  const [mobileOpenKey, setMobileOpenKey] = useState<string | null>(
    FAQ_ITEMS[0].key
  );
  const [votes, setVotes] = useState<Record<string, "yes" | "no">>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAQ_VOTES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, "yes" | "no">;
        window.setTimeout(() => setVotes(parsed), 0);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function handleVote(faqKey: string, helpful: boolean) {
    const val: "yes" | "no" = helpful ? "yes" : "no";
    const next = { ...votes, [faqKey]: val };
    setVotes(next);
    try {
      window.localStorage.setItem(FAQ_VOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }

    void fetch("/api/faq-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ faqKey, helpful }),
    }).catch(() => { });
  }

  const activeFaq = selectedKey
    ? FAQ_ITEMS.find((item) => item.key === selectedKey) ?? null
    : null;

  return (
    <>
      {/* Band 5: Warm Oat Cream Editorial Story + Hollow Display + Counter + FAQ (00:30–00:39) */}
      <section
        data-gsap-editorial
        className="bg-[#F6F9FC] px-4 pt-14 pb-16 text-[#0F2033] sm:px-8 sm:pt-20 sm:pb-20"
      >
        <div className="mx-auto max-w-5xl space-y-14">
          {/* Editorial Giant Typography with Hollow Outline Word ("ENTENG") */}
          <div className="space-y-6">
            <h2
              data-gsap-editorial-item
              className="font-[family-name:var(--font-titan)] text-4xl leading-[0.98] tracking-tight text-[#0F2033] sm:text-6xl lg:text-[68px]"
            >
              MENJAGA KEBIASAAN
              <br />
              HARUSNYA TERASA{" "}
              <span className="kindy-outline-word inline-block">ENTENG</span>
            </h2>

            <p
              data-gsap-editorial-item
              className="max-w-2xl text-sm font-medium leading-relaxed text-[#3C5269] sm:text-base"
            >
              Kindy dibuat buat pelajar dan remaja yang capek sama tracker produktivitas kaku penuh tanda merah. Di sini, bolong sehari nggak bikin usahamu hangus—tinggal lanjut lagi kapan pun kamu siap.
            </p>

            {/* 3 Non-Diagnostic Safe Pills */}
            <div data-gsap-editorial-item className="flex flex-wrap gap-2.5">

            </div>
          </div>

          {/* Clean Document-Folder Stat Cards (6 Fitur, 7 Mood, Gratis Tanpa Iklan) */}
          <div
            data-gsap-stats-strip
            className="grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            <DocumentFolderCard
              backHex="#006BA0"
              flapHex="#C6E8F8"
              sheetCount={3}
              tiltClass="md:-rotate-1 md:hover:rotate-0"
              icon={<Layers aria-hidden="true" className="h-3 w-3 text-[#006BA0]" />}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F2033]/75">
                Ruang Harian
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-titan)] text-3xl leading-tight text-[#006BA0] sm:text-4xl">
                <span data-gsap-stat data-target="6" className="tabular-nums">
                  6
                </span>{" "}
                Fitur
              </p>
            </DocumentFolderCard>

            <DocumentFolderCard
              backHex="#D99B00"
              flapHex="#FEE88C"
              sheetCount={2}
              icon={<Smile aria-hidden="true" className="h-3 w-3 text-[#B45309]" />}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F2033]/75">
                Ekspresi Harian
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-titan)] text-3xl leading-tight text-[#0F2033] sm:text-4xl">
                <span data-gsap-stat data-target="7" className="tabular-nums">
                  7
                </span>{" "}
                Mood
              </p>
            </DocumentFolderCard>

            <DocumentFolderCard
              backHex="#206B47"
              flapHex="#C6E8D6"
              sheetCount={3}
              tiltClass="md:rotate-1 md:hover:rotate-0"
              icon={<ShieldCheck aria-hidden="true" className="h-3 w-3 text-[#206B47]" />}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F2033]/75">
                Tanpa Iklan
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-titan)] text-3xl leading-tight text-[#206B47] sm:text-4xl">
                Gratis
              </p>
            </DocumentFolderCard>
          </div>

          {/* Master-Detail FAQ Section (#faq) */}
          <div id="faq" className="scroll-mt-24 space-y-6">
            <div data-gsap-faq-item>
              <span className="inline-flex rounded-full border border-[#0F2033] bg-[#FEE88C] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#0F2033]">
                TANYA JAWAB
              </span>
              <h3 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033] sm:text-3xl">
                Masih ada yang bikin penasaran?
              </h3>
            </div>

            {/* Desktop 2-Column Master-Detail */}
            <div
              data-gsap-faq-item
              className="hidden md:grid md:grid-cols-12 md:items-start md:gap-6"
            >
              <div
                role="tablist"
                aria-label="Daftar pertanyaan FAQ"
                className="space-y-2 md:col-span-5"
              >
                {FAQ_ITEMS.map((item) => {
                  const active = activeFaq?.key === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() =>
                        setSelectedKey((curr) =>
                          curr === item.key ? null : item.key
                        )
                      }
                      className={cn(
                        "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left text-sm font-bold transition-all",
                        active
                          ? "border-[#0F2033] bg-[#C6E8F8] text-[#0F2033] shadow-[0_3px_0_#0F2033]"
                          : "border-[#0F2033]/20 bg-[#F8FAFC] text-[#3C5269] hover:border-[#0F2033] hover:text-[#0F2033]"
                      )}
                    >
                      <span className="leading-snug">{item.q}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-200",
                          active
                            ? "translate-x-0 rotate-90 opacity-100"
                            : "-translate-x-1 opacity-40 group-hover:translate-x-0 group-hover:opacity-100"
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              <motion.div
                layout={!shouldReduceMotion}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border-2 border-[#0F2033] bg-[#F8FAFC] p-6 shadow-[0_5px_0_#0F2033] sm:p-7 md:col-span-7"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {activeFaq ? (
                    <motion.div
                      key={activeFaq.key}
                      initial={
                        shouldReduceMotion
                          ? false
                          : { opacity: 0, y: 10, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: 0, y: -8, scale: 0.985 }
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                      }
                    >
                      <span className="inline-flex rounded-full border border-[#0F2033] bg-[#FEE88C] px-3 py-0.5 font-mono text-[11px] font-bold text-[#0F2033]">
                        {activeFaq.category} · {activeFaq.updatedLabel}
                      </span>
                      <h4 className="mt-3 text-lg font-bold leading-snug text-[#0F2033] sm:text-xl">
                        {activeFaq.q}
                      </h4>

                      <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#3C5269] sm:text-[15px]">
                        {activeFaq.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      <FaqHelpfulBar
                        item={activeFaq}
                        voted={votes[activeFaq.key]}
                        onVote={handleVote}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="faq-collapsed"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={
                        shouldReduceMotion ? { duration: 0 } : { duration: 0.18 }
                      }
                      className="py-10 text-center"
                    >
                      <p className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                        Pertanyaan ditutup dulu
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#3C5269]">
                        Klik salah satu pertanyaan di kiri buat lihat jawabannya.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Mobile Accordion */}
            <div data-gsap-faq-item className="space-y-2.5 md:hidden">
              {FAQ_ITEMS.map((item) => {
                const isOpen = mobileOpenKey === item.key;
                return (
                  <div
                    key={item.key}
                    className={cn(
                      "overflow-hidden rounded-2xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] transition-shadow duration-200",
                      isOpen && "shadow-[0_4px_0_#0F2033]"
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setMobileOpenKey((curr) =>
                          curr === item.key ? null : item.key
                        )
                      }
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                        isOpen ? "bg-[#C6E8F8]/65" : "hover:bg-[#F3F7FB]"
                      )}
                    >
                      <span className="text-xs font-bold leading-snug text-[#0F2033] sm:text-sm">
                        {item.q}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 text-[#0F2033] transition-transform duration-200",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={
                            shouldReduceMotion
                              ? false
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            shouldReduceMotion
                              ? undefined
                              : { height: 0, opacity: 0 }
                          }
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
                          }
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#0F2033]/15 px-4 pt-3 pb-4">
                            <span className="inline-flex rounded-full border border-[#0F2033] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F2033]">
                              {item.category} · {item.updatedLabel}
                            </span>
                            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#3C5269]">
                              {item.paragraphs.map((p, idx) => (
                                <p key={idx}>{p}</p>
                              ))}
                            </div>
                            <FaqHelpfulBar
                              item={item}
                              voted={votes[item.key]}
                              onVote={handleVote}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Full-Bleed Closing Giant Rising Butter Smile Dome Footer (matching Dome #2) */}
      <footer
        data-gsap-footer
        className="relative overflow-hidden bg-[#006BA0] pt-10 text-[#0F2033] sm:pt-14"
      >
        {/* Massive Full-Bleed Butter Smile Dome edge-to-edge */}
        <div
          data-gsap-footer-dome
          className="relative -mx-[6%] overflow-hidden rounded-t-[50%_130px] border-t-2 border-[#0F2033] bg-[#FEE88C] px-[8%] pt-14 pb-20 text-center sm:rounded-t-[50%_220px] sm:pt-18 sm:pb-24"
        >
          {/* Giant Happy Kindy Eyes & ω Smile */}
          <div
            data-gsap-footer-item
            aria-hidden="true"
            className="mx-auto mb-6 flex flex-col items-center gap-2"
          >
            <div className="flex items-center gap-10 sm:gap-14">
              <span className="relative h-7 w-7 rounded-full bg-[#0F2033] sm:h-9 sm:w-9">
                <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F8FAFC]" />
              </span>
              <span className="relative h-7 w-7 rounded-full bg-[#0F2033] sm:h-9 sm:w-9">
                <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F8FAFC]" />
              </span>
            </div>
            <svg width="56" height="22" viewBox="0 0 62 24" fill="none">
              <path
                d="M8 7 Q20 22 31 8 Q42 22 54 7"
                stroke="#0F2033"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h2
            data-gsap-footer-item
            className="mx-auto max-w-2xl font-[family-name:var(--font-titan)] text-3xl leading-[1.06] tracking-tight text-[#0F2033] sm:text-5xl"
          >
            BIKIN HARI BIASA JADI LEBIH SERU BARENG KINDY!
          </h2>
          <p
            data-gsap-footer-item
            className="mx-auto mt-3 font-sans text-sm font-bold text-[#006BA0] sm:text-base"
          >
            Siap nemenin mood {moodMeta.label.toLowerCase()}mu hari ini!
          </p>

          <div
            data-gsap-footer-item
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="kindy-pill-btn inline-flex items-center gap-2 bg-[#0F2033] px-6 py-3 text-sm font-bold text-[#FEE88C]"
            >
              <span>
                {isLoggedIn ? "Lanjutkan ke Home" : "Mulai Gratis Sekarang"}
              </span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            {!isLoggedIn && (
              <Link
                href="/login"
                className="kindy-pill-btn inline-flex items-center bg-[#F8FAFC] px-6 py-3 text-sm font-bold text-[#0F2033]"
              >
                Masuk Akun
              </Link>
            )}
          </div>

          {/* Clean Footer Meta pushed near bottom edge; floating pill handles Back-to-Top */}
          <div className="mx-auto mt-20 flex max-w-5xl flex-wrap items-center justify-between gap-3 border-t border-[#0F2033]/20 pt-5 text-xs font-bold text-[#0F2033]/80 sm:mt-24">
            <span>© 2026 Kindy · Teman habit bebas tekanan.</span>
            <div className="flex items-center gap-4">
              <a href="#cerita" className="hover:text-[#006BA0]">
                Tentang
              </a>
              <a href="#carousel-fitur" className="hover:text-[#006BA0]">
                Fitur
              </a>
              <a href="#faq" className="hover:text-[#006BA0]">
                FAQ
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
