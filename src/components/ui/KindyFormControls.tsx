"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Shared Popover Outside-Click & Escape Hook                                 */
/* -------------------------------------------------------------------------- */
function useDismissPopover(
  open: boolean,
  setOpen: (v: boolean) => void
) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  return rootRef;
}

/* -------------------------------------------------------------------------- */
/* 1. KindySelect (Styled Tactile Dropdown)                                   */
/* -------------------------------------------------------------------------- */
export interface KindySelectOption {
  value: string;
  label: string;
  hint?: string;
}

export function KindySelect({
  value,
  onChange,
  options,
  placeholder = "Pilih opsi",
  disabled = false,
  id,
  ariaLabel,
  className,
  align = "left",
}: {
  value: string;
  onChange: (value: string) => void;
  options: KindySelectOption[];
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useDismissPopover(open, setOpen);
  const selected = options.find((o) => o.value === value);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2 text-left text-xs font-bold text-[#0F2033] transition-all disabled:cursor-not-allowed disabled:opacity-60",
          open
            ? "border-[#006BA0] border-b-[4px] border-b-[#004E75] bg-[#E4F5FE]/40"
            : "border-[#7A94AC] bg-[#FCFEFF] hover:border-[#4BA3D6]"
        )}
      >
        <span className={cn("truncate", !selected && "text-[#3C5269]/80")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#3C5269] transition-transform duration-150",
            open && "rotate-180 text-[#006BA0]"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "absolute z-50 mt-1.5 max-h-56 min-w-full overflow-y-auto rounded-2xl border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-1.5 shadow-[0_14px_28px_-10px_rgba(15,32,51,0.2)]",
              align === "right" ? "right-0" : "left-0"
            )}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors",
                      isSelected
                        ? "bg-[#E4F5FE] text-[#004E75]"
                        : "text-[#0F2033] hover:bg-[#F3F7FB]"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {opt.label}
                      {opt.hint && (
                        <span className="ml-1.5 text-[10px] font-medium text-[#3C5269]">
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#006BA0]" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. KindyDatePicker (Styled Tactile Mini Calendar Popover)                  */
/* -------------------------------------------------------------------------- */
const ID_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function parseDateParts(dateStr: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > 31) return null;
  return { y, m, d };
}

function toYmd(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, "0")}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function formatDateIndonesian(dateStr: string): string {
  const p = parseDateParts(dateStr);
  if (!p) return "";
  return `${String(p.d).padStart(2, "0")} ${ID_MONTHS[p.m].slice(0, 3)} ${p.y}`;
}

export function KindyDatePicker({
  value,
  onChange,
  placeholder = "Pilih tanggal",
  clearable = false,
  id,
  className,
  align = "left",
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  clearable?: boolean;
  id?: string;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useDismissPopover(open, setOpen);

  const initialParts = parseDateParts(value);
  const nowDate = new Date();
  const todayStr = toYmd(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate()
  );

  const [viewYear, setViewYear] = useState(
    initialParts?.y ?? nowDate.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    initialParts?.m ?? nowDate.getMonth()
  );

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const out: Array<{ ymd: string; day: number; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const dt = new Date(viewYear, viewMonth, -i);
      out.push({
        ymd: toYmd(dt.getFullYear(), dt.getMonth(), dt.getDate()),
        day: dt.getDate(),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      out.push({
        ymd: toYmd(viewYear, viewMonth, d),
        day: d,
        inMonth: true,
      });
    }
    const rem = 42 - out.length;
    for (let d = 1; d <= rem; d++) {
      const dt = new Date(viewYear, viewMonth + 1, d);
      out.push({
        ymd: toYmd(dt.getFullYear(), dt.getMonth(), dt.getDate()),
        day: dt.getDate(),
        inMonth: false,
      });
    }
    return out;
  }, [viewYear, viewMonth]);

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleOpenToggle() {
    if (!open) {
      const p = parseDateParts(value);
      if (p) {
        setViewYear(p.y);
        setViewMonth(p.m);
      }
    }
    setOpen((p) => !p);
  }

  const displayLabel = formatDateIndonesian(value);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex w-full items-center gap-1.5 rounded-2xl border-2 px-3 py-2 transition-all",
          open
            ? "border-[#006BA0] border-b-[4px] border-b-[#004E75] bg-[#E4F5FE]/40"
            : "border-[#7A94AC] bg-[#FCFEFF] hover:border-[#4BA3D6]"
        )}
      >
        <button
          id={id}
          type="button"
          onClick={handleOpenToggle}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-[#006BA0]" />
          <span
            className={cn(
              "truncate font-mono text-xs font-bold tabular-nums",
              displayLabel ? "text-[#0F2033]" : "font-sans text-[#3C5269]/80"
            )}
          >
            {displayLabel || placeholder}
          </span>
        </button>

        {clearable && value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus tanggal"
            className="cursor-pointer rounded-full p-0.5 text-[#3C5269] hover:bg-[#F6C6C6] hover:text-[#942929]"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "absolute z-50 mt-1.5 w-[272px] rounded-[22px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-3.5 shadow-[0_16px_32px_-12px_rgba(15,32,51,0.24)]",
              align === "right" ? "right-0" : "left-0"
            )}
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Bulan sebelumnya"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCE6F0] bg-[#F3F7FB] text-[#0F2033] hover:border-[#4BA3D6]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="font-[family-name:var(--font-fredoka)] text-xs font-bold text-[#0F2033]">
                {ID_MONTHS[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Bulan berikutnya"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCE6F0] bg-[#F3F7FB] text-[#0F2033] hover:border-[#4BA3D6]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] font-bold text-[#3C5269]">
              {["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"].map((d) => (
                <span key={d} className="py-1">
                  {d}
                </span>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((c) => {
                const isSelected = c.ymd === value;
                const isToday = c.ymd === todayStr;
                return (
                  <button
                    key={c.ymd}
                    type="button"
                    onClick={() => {
                      onChange(c.ymd);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full font-mono text-[11px] font-bold tabular-nums transition-colors",
                      !c.inMonth && "opacity-35",
                      isSelected
                        ? "border-2 border-[#CFA019] bg-[#FEE88C] text-[#0F2033]"
                        : isToday
                          ? "border-2 border-[#4BA3D6] bg-[#E4F5FE] text-[#004E75]"
                          : "text-[#0F2033] hover:bg-[#F3F7FB]"
                    )}
                  >
                    {c.day}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t-2 border-[#EBF1F6] pt-2.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  onChange(todayStr);
                  setOpen(false);
                }}
                className="cursor-pointer rounded-full border border-[#4BA3D6] bg-[#E4F5FE] px-2.5 py-1 font-bold text-[#004E75] hover:bg-[#C6E8F8]"
              >
                Hari ini
              </button>
              {clearable && value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                  className="cursor-pointer rounded-full border border-[#DCE6F0] bg-[#F3F7FB] px-2.5 py-1 font-bold text-[#3C5269] hover:text-[#942929]"
                >
                  Kosongkan
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. KindyTimePicker (Styled Tactile Time Popover)                           */
/* -------------------------------------------------------------------------- */
function parseTimeParts(timeStr: string): { h: number; m: number } | null {
  const match = /^(\d{2}):(\d{2})/.exec(timeStr.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return { h, m };
}

function formatHm(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function KindyTimePicker({
  value,
  onChange,
  placeholder = "--:--",
  clearable = true,
  compact = false,
  prefixLabel,
  id,
  className,
  align = "left",
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  clearable?: boolean;
  compact?: boolean;
  prefixLabel?: string;
  id?: string;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useDismissPopover(open, setOpen);

  const parsed = parseTimeParts(value);
  const hour = parsed?.h ?? 8;
  const minute = parsed?.m ?? 0;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-1.5 transition-all",
          compact
            ? cn(
                "rounded-full border-2 px-3 py-1 text-[11px] font-bold text-[#0F2033]",
                open
                  ? "border-[#006BA0] bg-[#E4F5FE]"
                  : "border-[#DCE6F0] bg-[#F3F7FB] hover:border-[#7EBCE0]"
              )
            : cn(
                "w-full rounded-2xl border-2 px-3 py-2",
                open
                  ? "border-[#006BA0] border-b-[4px] border-b-[#004E75] bg-[#E4F5FE]/40"
                  : "border-[#7A94AC] bg-[#FCFEFF] hover:border-[#4BA3D6]"
              )
        )}
      >
        <button
          id={id}
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
        >
          {compact ? (
            <Bell className="h-3 w-3 shrink-0 text-[#006BA0]" />
          ) : (
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#006BA0]" />
          )}
          {prefixLabel && (
            <span className="shrink-0 text-[11px] font-bold text-[#0F2033]">
              {prefixLabel}
            </span>
          )}
          <span
            className={cn(
              "font-mono font-bold tabular-nums",
              compact ? "text-[11px]" : "text-xs",
              parsed ? "text-[#0F2033]" : "text-[#3C5269]/75"
            )}
          >
            {parsed ? formatHm(parsed.h, parsed.m) : placeholder}
          </span>
        </button>

        {clearable && parsed && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus jam"
            className="cursor-pointer rounded-full p-0.5 text-[#3C5269] hover:bg-[#F6C6C6] hover:text-[#942929]"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "absolute z-50 mt-1.5 w-[248px] rounded-[22px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-3.5 shadow-[0_16px_32px_-12px_rgba(15,32,51,0.24)]",
              align === "right" ? "right-0" : "left-0"
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-[family-name:var(--font-fredoka)] text-xs font-bold text-[#0F2033]">
                Atur Jam
              </span>
              <span className="rounded-full border border-[#CFA019] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-xs font-extrabold tabular-nums text-[#0F2033]">
                {formatHm(hour, minute)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="mb-1 text-center font-mono text-[10px] font-bold text-[#3C5269]">
                  JAM
                </p>
                <div className="grid max-h-36 grid-cols-3 gap-1 overflow-y-auto pr-0.5">
                  {Array.from({ length: 24 }).map((_, h) => {
                    const active = h === hour && Boolean(parsed);
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => onChange(formatHm(h, minute))}
                        className={cn(
                          "cursor-pointer rounded-lg py-1 font-mono text-[11px] font-bold tabular-nums transition-colors",
                          active
                            ? "bg-[#006BA0] text-[#FCFEFF]"
                            : "bg-[#F3F7FB] text-[#0F2033] hover:bg-[#E4F5FE]"
                        )}
                      >
                        {String(h).padStart(2, "0")}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1 text-center font-mono text-[10px] font-bold text-[#3C5269]">
                  MENIT
                </p>
                <div className="grid max-h-36 grid-cols-2 gap-1 overflow-y-auto pr-0.5">
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => {
                    const active = m === minute && Boolean(parsed);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onChange(formatHm(hour, m))}
                        className={cn(
                          "cursor-pointer rounded-lg py-1 font-mono text-[11px] font-bold tabular-nums transition-colors",
                          active
                            ? "bg-[#FEE88C] text-[#0F2033] ring-1 ring-[#CFA019]"
                            : "bg-[#F3F7FB] text-[#0F2033] hover:bg-[#E4F5FE]"
                        )}
                      >
                        :{String(m).padStart(2, "0")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t-2 border-[#EBF1F6] pt-2.5 text-[11px]">
              {clearable ? (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                  className="cursor-pointer rounded-full border border-[#DCE6F0] bg-[#F3F7FB] px-2.5 py-1 font-bold text-[#3C5269] hover:text-[#942929]"
                >
                  Hapus
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  if (!parsed) onChange(formatHm(hour, minute));
                  setOpen(false);
                }}
                className="cursor-pointer rounded-full border border-[#004E75] bg-[#006BA0] px-3 py-1 font-bold text-[#FCFEFF] hover:bg-[#005885]"
              >
                Selesai
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
