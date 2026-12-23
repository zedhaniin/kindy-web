"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const TOUR_STEPS = [
  {
    target: "pet-card",
    title: "1. Pet & Mood Harian",
    body: "Di sini Kindy nyapa kamu pakai afirmasi hangat. Kamu bisa ganti mood kapan aja dan cek fokus serta minum air hari ini.",
  },
  {
    target: "header-actions",
    title: "2. Streak, Notifikasi & Settings",
    body: "Pantau streak harian (ada 2 jatah istirahat per minggu tanpa hukuman!), cek pengingat di lonceng, atau atur akun & tema.",
  },
  {
    target: "mini-calendar",
    title: "3. Kalender Mini",
    body: "Lihat titik warna mood per tanggal dalam tampilan Hari, Minggu, atau Bulan. Klik ikon kalender untuk buka kalender lengkap.",
  },
  {
    target: "bento-previews",
    title: "4. Ringkasan Fitur",
    body: "Akses cepat ke Task, Focus Timer, Wellness, dan Wallet langsung dari beranda—semuanya ringan dan privat.",
  },
  {
    target: "main-nav",
    title: "5. Navigasi Utama",
    body: "Pindah ke fitur lain lewat menu bawah di HP (ada tombol Menu untuk kalender, wellness & wallet) atau sidebar di desktop.",
  },
] as const;

export function SpotlightTour({
  open,
  onComplete,
}: {
  open: boolean;
  onComplete: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const step = TOUR_STEPS[stepIdx];

  useEffect(() => {
    if (!open || !step) return;

    function measure() {
      const els = Array.from(
        document.querySelectorAll(`[data-tour="${step.target}"]`)
      );
      const visible = els.find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (!visible) {
        setRect(null);
        return;
      }
      visible.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const r = visible.getBoundingClientRect();
      setRect({
        top: Math.max(8, r.top - 6),
        left: Math.max(8, r.left - 6),
        width: r.width + 12,
        height: r.height + 12,
      });
    }

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step]);

  if (!open) return null;

  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tur pengenalan Kindy"
      className="fixed inset-0 z-50"
    >
      {/* Translucent backdrop */}
      <div className="fixed inset-0 bg-[#0F2033]/55 backdrop-blur-[1px]" />

      {/* Highlight cutout frame */}
      {rect && (
        <div
          aria-hidden="true"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
          className="pointer-events-none fixed rounded-3xl border-2 border-[#FEE88C] shadow-[0_0_0_9999px_rgba(15,32,51,0.38)] transition-all duration-200"
        />
      )}

      {/* Floating Popover Card */}
      <div className="fixed inset-x-4 bottom-6 z-10 mx-auto max-w-md sm:bottom-10">
        <div className="bento-card rounded-3xl border border-[var(--border-ui)] p-5 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-[var(--brand-primary)]">
              LANGKAH {stepIdx + 1} / {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-text-secondary hover:bg-bg-sunken hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
              <span>Lewati tur</span>
            </button>
          </div>

          <h3 className="mt-2 text-lg font-bold text-text-primary">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
            {step.body}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs font-semibold text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  onComplete();
                } else {
                  setStepIdx((i) => i + 1);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              <span>{isLast ? "Selesai" : "Lanjut"}</span>
              {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
