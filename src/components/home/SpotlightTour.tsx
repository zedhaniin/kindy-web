"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const TOUR_STEPS = [
  {
    target: "pet-card",
    title: "1. Pet Streak & Kamar Kindy",
    body: "Ketuk pet biar menyapa, ubah namanya lewat ikon pensil, atau buka Kamar Kindy untuk ganti aksesoris, kasih camilan & cek misi harian!",
  },
  {
    target: "mini-calendar",
    title: "2. Kalender Mingguan & Mood",
    body: "Lihat galeri mood 7 hari terakhir atau tekan tombol Cek Mood kapan pun mau memperbarui suasana hatimu.",
  },
  {
    target: "bento-previews",
    title: "3. Ringkasan Folder Fitur",
    body: "Akses cepat ke Task, Focus Timer, tambah minum di Wellness, dan Saldo Wallet langsung dari beranda.",
  },
  {
    target: "header-actions",
    title: "4. Profil & Notifikasi",
    body: "Klik pill @username untuk atur akunmu, dan cek lonceng notifikasi untuk pengingat jadwal maupun tugas.",
  },
  {
    target: "main-nav",
    title: "5. Navigasi Utama",
    body: "Pindah ke fitur lain lewat menu bawah di HP (ikon pet di tengah langsung ke Kamar Kindy) atau sidebar di desktop.",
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
      const top = Math.max(8, r.top - 6);
      const left = Math.max(8, r.left - 6);
      setRect({
        top,
        left,
        width: Math.min(r.width + 12, window.innerWidth - left - 8),
        height: Math.min(r.height + 12, window.innerHeight - top - 8),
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
          className="pointer-events-none fixed rounded-3xl border-2 border-[#52B3EC] shadow-[0_0_0_9999px_rgba(15,32,51,0.38)] transition-all duration-200"
        />
      )}

      {/* Floating Popover Card */}
      <div className="fixed inset-x-4 bottom-6 z-10 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] sm:bottom-10">
        <div className="duo-card rounded-[28px] bg-[#FCFEFF] p-5 shadow-[0_18px_40px_-12px_rgba(15,32,51,0.28)]">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-[#52B3EC] bg-[#E1F3FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#00527D]">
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
              className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-full px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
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
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1 rounded-full px-5 py-2 text-xs font-bold"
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
