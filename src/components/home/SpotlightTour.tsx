"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const TOUR_STEPS = [
  {
    target: "pet-card",
    title: "1. Pet Streak & Aksesoris",
    body: "Ketuk pet biar menyapa, kasih camilan/minuman buat tambah XP, dan drag aksesoris ke atas pet sesuai levelmu.",
  },
  {
    target: "header-actions",
    title: "2. 5 Misi Harian",
    body: "Selesaikan misi ringan tiap hari (acak tiap tanggal) buat naikin level pet. Bolong 1–3 hari aman membeku, dan kamu punya kuota pulihkan bulanan!",
  },
  {
    target: "mini-calendar",
    title: "3. Kalender Mood",
    body: "Tiap kotak tanggal berubah warna dan ekspresi sesuai mood hari itu. Klik Buka Kalender untuk jadwal & deadline lengkap.",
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
        <div className="rounded-[28px] border-2 border-[#0F2033] bg-[#FBF7F0] p-5 shadow-[0_6px_0_#0F2033]">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0F2033]">
              LANGKAH {stepIdx + 1} / {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-[#3C5269] hover:bg-[#E4ECF4] hover:text-[#0F2033]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Lewati tur</span>
            </button>
          </div>

          <h3 className="mt-2 font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#3C5269]">
            {step.body}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F2033] disabled:cursor-not-allowed disabled:opacity-40"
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
              className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1 bg-[#0F2033] px-5 py-2 text-xs font-bold text-[#FEE88C]"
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
