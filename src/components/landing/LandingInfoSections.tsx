"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  HeartHandshake,
  Lock,
  Sparkles,
} from "lucide-react";
import { KindyLogo } from "@/components/brand/KindyBrandMark";
import { PloppBackdropShapes } from "@/components/brand/PloppBackdropShapes";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { FAQ_ITEMS, type FaqItem } from "@/lib/faq-data";
import { cn } from "@/lib/utils";

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Cek Rasa Sebentar",
    desc: "Buka Kindy, pilih 1 dari 7 emosi yang paling dekat sama rasamu hari ini dalam 1–2 tap.",
    badgeBgVar: "var(--accent-butter)",
    badgeFgVar: "var(--accent-butter-text)",
    tiltClass: "md:-rotate-1",
  },
  {
    num: "02",
    title: "Pilih Satu Langkah Kecil",
    desc: "Tulis catatan, mulai Focus 15 menit, centang 1 tugas, atau catat segelas air minum.",
    badgeBgVar: "var(--brand-pastel)",
    badgeFgVar: "var(--text-primary)",
    tiltClass: "md:rotate-1",
  },
  {
    num: "03",
    title: "Apresiasi & Istirahat",
    desc: "Dapatkan kalimat afirmasi hangat dari Kindy tanpa skor produktivitas atau rasa bersalah.",
    badgeBgVar: "var(--mood-calm-bg)",
    badgeFgVar: "var(--mood-calm-fg)",
    tiltClass: "md:-rotate-1",
  },
] as const;

const SAFE_PRINCIPLES = [
  {
    title: "100% Privat",
    desc: "Tidak ada feed publik, likes, komentar, atau leaderboard. Catatan dan datamu cuma milikmu.",
    icon: Lock,
    bgVar: "var(--brand-pastel)",
    fgVar: "var(--text-primary)",
    accentStrip: "#8CCBF0",
  },
  {
    title: "Zero-Guilt",
    desc: "Hari berat atau terlewat nggak pernah dihukum tanda merah atau streak hangus.",
    icon: Sparkles,
    bgVar: "var(--accent-butter)",
    fgVar: "var(--accent-butter-text)",
    accentStrip: "#FEE88C",
  },
  {
    title: "Tanpa Diagnosis",
    desc: "Kindy menemani refleksi ringan sehari-hari, bukan memberi diagnosis medis atau klinis.",
    icon: HeartHandshake,
    bgVar: "var(--mood-calm-bg)",
    fgVar: "var(--mood-calm-fg)",
    accentStrip: "#9CD4B8",
  },
] as const;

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
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-4">
      <span className="text-xs font-medium text-text-secondary">
        {voted ? "Status masukan tercatat" : "Apakah jawaban ini membantu?"}
      </span>

      {voted ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-ui)] bg-[var(--mood-calm-bg)] px-3 py-1 text-xs font-semibold text-[var(--mood-calm-fg)]">
          <Check className="h-3.5 w-3.5" />
          <span>
            {voted === "yes"
              ? "Makasih! Senang ini membantu."
              : "Makasih masukannya, akan kami perjelas lagi!"}
          </span>
        </span>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onVote(item.key, true)}
            className="bento-interactive cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold text-text-primary"
          >
            Ya
          </button>
          <button
            type="button"
            onClick={() => onVote(item.key, false)}
            className="bento-interactive cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            Tidak
          </button>
        </div>
      )}
    </div>
  );
}

/** Intro & Profile sections shown right after Hero */
export function LandingAboutSections() {
  return (
    <div className="space-y-10">
      {/* Cara Kerja (3 Langkah 30-90 Detik) */}
      <section id="cara-kerja" className="scroll-mt-24 space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Ringan dipakai kapan aja kamu butuh
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((s) => (
            <div
              key={s.num}
              className={cn(
                "bento-card h-full rounded-3xl p-5 transition-transform duration-200 hover:rotate-0 motion-reduce:rotate-0 sm:p-6",
                s.tiltClass
              )}
            >
              <span
                style={{
                  backgroundColor: s.badgeBgVar,
                  color: s.badgeFgVar,
                }}
                className="inline-flex rounded-xl border-2 border-[var(--border-ui)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums shadow-[2px_3px_0_var(--neo-shadow)]"
              >
                {s.num}
              </span>
              <h3 className="mt-3 text-base font-bold text-text-primary">
                {s.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Prinsip Aman — Compact Left-Pastel Accent Strips */}
      <section id="privasi" className="scroll-mt-24 space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Dirancang biar kamu betah tanpa terbebani
        </h2>

        <div className="space-y-3">
          {SAFE_PRINCIPLES.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="bento-card relative flex flex-col gap-2 overflow-hidden rounded-2xl py-4 pl-6 pr-5 sm:flex-row sm:items-center sm:gap-4"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: p.accentStrip }}
                  className="absolute inset-y-0 left-0 w-2.5 border-r-2 border-[var(--border-ui)]"
                />
                <div className="flex shrink-0 items-center gap-3 sm:w-48">
                  <span
                    style={{ backgroundColor: p.bgVar, color: p.fgVar }}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--border-ui)] shadow-[2px_2px_0_var(--neo-shadow)]"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold text-text-primary sm:text-base">
                    {p.title}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Bottom Register / Closing CTA panel + Master-Detail FAQ + Footer */
export function LandingClosingAndFaq({ isLoggedIn }: { isLoggedIn: boolean }) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedKey, setSelectedKey] = useState<string>(FAQ_ITEMS[0].key);
  const [mobileOpenKey, setMobileOpenKey] = useState<string | null>(
    FAQ_ITEMS[0].key
  );
  const [votes, setVotes] = useState<Record<string, "yes" | "no">>({});

  // Restore saved FAQ votes cleanly on mount
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(FAQ_VOTES_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Record<string, "yes" | "no">;
        if (parsed && typeof parsed === "object") {
          setVotes(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  function handleVote(faqKey: string, helpful: boolean) {
    if (votes[faqKey]) return;
    const val: "yes" | "no" = helpful ? "yes" : "no";
    const next = { ...votes, [faqKey]: val };
    setVotes(next);
    try {
      window.localStorage.setItem(FAQ_VOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }

    // Record anonymous aggregate count in TiDB
    void fetch("/api/faq-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ faqKey, helpful }),
    }).catch(() => {});
  }

  const activeFaq =
    FAQ_ITEMS.find((item) => item.key === selectedKey) ?? FAQ_ITEMS[0];

  return (
    <div className="space-y-12">
      {/* Closing Register CTA Panel gaya Plopp */}
      <section className="bento-card relative overflow-hidden rounded-[28px] px-6 pt-8 pb-0 sm:px-10 sm:pt-10">
        <PloppBackdropShapes variant="closing" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <h2 className="max-w-lg text-2xl font-bold leading-snug tracking-tight text-text-primary sm:text-3xl">
            Siap punya{" "}
            <span className="inline-block -rotate-1 rounded-xl border-2 border-[var(--border-ui)] bg-[var(--accent-butter)] px-2.5 py-0.5 text-[var(--accent-butter-text)] shadow-[2px_3px_0_var(--neo-shadow)] motion-reduce:rotate-0">
              ruang tenangmu
            </span>{" "}
            sendiri hari ini?
          </h2>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-text-secondary sm:text-sm">
            Gratis dipakai, bebas iklan, dan bisa mulai pelan-pelan dari satu cek mood sederhana.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-6 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              {isLoggedIn ? "Lanjutkan ke Home" : "Mulai Gratis Sekarang"}
            </Link>
            {!isLoggedIn && (
              <Link
                href="/login"
                className="bento-interactive rounded-2xl px-5 py-3 text-sm font-semibold text-text-primary"
              >
                Masuk Akun
              </Link>
            )}
          </div>

          <div className="pointer-events-none mt-6 flex flex-col items-center">
            <div className="mb-2 flex w-full justify-end pl-20 sm:pl-28">
              <KindySpeechBubble align="right" className="max-w-[215px]">
                <p className="text-[11px] font-semibold text-text-primary">
                  Aku tungguin di dalam ya!
                </p>
              </KindySpeechBubble>
            </div>
            <MoodPeekMonster
              mood={null}
              waving
              outlined
              waveArcColor="#006BA0"
              size={250}
              className="-mb-[3px] h-auto w-[215px] sm:w-[255px]"
            />
          </div>
        </div>
      </section>

      {/* Master-Detail FAQ Section wrapped inside unified card */}
      <section
        id="faq"
        className="bento-card scroll-mt-24 space-y-6 rounded-[28px] p-6 sm:p-8 lg:p-10"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Masih penasaran tentang Kindy?
          </h2>
          <p className="mt-1 text-xs text-text-secondary sm:text-sm">
            Pilih pertanyaan di kiri untuk membaca jawabannya pelan-pelan.
          </p>
        </div>

        {/* Desktop Master-Detail Layout */}
        <div className="hidden md:grid md:grid-cols-12 md:items-start md:gap-6">
          {/* Left: Question List */}
          <div
            role="tablist"
            aria-label="Daftar pertanyaan FAQ"
            className="space-y-2 md:col-span-5"
          >
            {FAQ_ITEMS.map((item) => {
              const active = item.key === activeFaq.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedKey(item.key)}
                  className={cn(
                    "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all",
                    active
                      ? "border-2 border-[var(--border-ui)] bg-[var(--brand-pastel)] text-text-primary shadow-[3px_4px_0_var(--neo-shadow)]"
                      : "border-2 border-transparent text-text-secondary hover:border-[var(--border-soft)] hover:bg-bg-base hover:text-text-primary"
                  )}
                >
                  <span className="leading-snug">{item.q}</span>
                  <ArrowRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-all",
                      active
                        ? "translate-x-0 text-[var(--brand-primary)] opacity-100"
                        : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-65"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Detail Answer Card (without developer attribution) */}
          <div className="rounded-3xl border-2 border-[var(--border-ui)] bg-bg-base p-6 shadow-[3px_4px_0_var(--neo-shadow)] sm:p-7 md:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFaq.key}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <h3 className="text-lg font-bold leading-snug text-text-primary sm:text-xl">
                  {activeFaq.q}
                </h3>
                <p className="mt-1 font-mono text-[11px] font-medium text-text-secondary">
                  {activeFaq.category} · {activeFaq.updatedLabel}
                </p>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-text-secondary">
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
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Accordion Layout */}
        <div className="space-y-3 md:hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = mobileOpenKey === item.key;
            return (
              <div
                key={item.key}
                className="overflow-hidden rounded-2xl border-2 border-[var(--border-ui)] bg-bg-base shadow-[2px_3px_0_var(--neo-shadow)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setMobileOpenKey((curr) =>
                      curr === item.key ? null : item.key
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <span className="text-xs font-bold leading-snug text-text-primary sm:text-sm">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-text-secondary transition-transform duration-200",
                      isOpen && "rotate-180 text-[var(--brand-primary)]"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--border-soft)] px-4 pt-3 pb-4">
                    <p className="font-mono text-[10px] font-medium text-text-secondary">
                      {item.category} · {item.updatedLabel}
                    </p>
                    <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-text-secondary">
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
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer Soft Neo-Brutalism */}
      <footer className="bento-card rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="space-y-3 md:col-span-6">
            <KindyLogo size="md" />
            <p className="max-w-sm text-xs leading-relaxed text-text-secondary sm:text-sm">
              Teman harian tenang untuk mengenali perasaan, mengatur tugas, menjaga fokus, menulis catatan pribadi, dan merawat keseharian tanpa tekanan.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3 py-1 text-[11px] font-semibold text-text-primary">
                100% Privat
              </span>
              <span className="rounded-full border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--mood-calm-fg)]">
                Bebas Iklan
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-2.5 md:col-span-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Jelajahi
            </p>
            <ul className="space-y-2 text-xs font-semibold text-text-primary">
              <li>
                <a
                  href="#cara-kerja"
                  className="transition-colors hover:text-[var(--brand-primary)]"
                >
                  Tentang Kindy
                </a>
              </li>
              <li>
                <a
                  href="#fitur"
                  className="transition-colors hover:text-[var(--brand-primary)]"
                >
                  Demonstrasi Fitur
                </a>
              </li>
              <li>
                <a
                  href="#privasi"
                  className="transition-colors hover:text-[var(--brand-primary)]"
                >
                  Prinsip Aman
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="transition-colors hover:text-[var(--brand-primary)]"
                >
                  Tanya Jawab (FAQ)
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Account Actions */}
          <div className="space-y-3 md:col-span-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Mulai Ruangmu
            </p>
            <div className="flex flex-col gap-2">
              {isLoggedIn ? (
                <Link
                  href="/home"
                  className="inline-flex items-center justify-center rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
                >
                  Buka Home
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
                  >
                    Daftar Akun Gratis
                  </Link>
                  <Link
                    href="/login"
                    className="bento-interactive inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold text-text-primary"
                  >
                    Masuk Akun
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-4 text-[11px] text-text-secondary">
          <span>© 2026 Kindy · Ruang tenang &amp; bebas tekanan.</span>
          <span>Non-diagnostik · Data tetap milikmu.</span>
        </div>
      </footer>
    </div>
  );
}
