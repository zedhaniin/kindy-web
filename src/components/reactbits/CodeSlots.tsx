"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface CodeSlotsProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  onComplete?: (code: string) => void;
}

export function CodeSlots({
  length = 6,
  value,
  onChange,
  disabled = false,
  hasError = false,
  onComplete,
}: CodeSlotsProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  function updateAt(index: number, char: string) {
    const clean = char.replace(/\D/g, "");
    if (!clean) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    // Handle pasting multiple digits
    if (clean.length > 1) {
      const pasted = clean.slice(0, length);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      if (pasted.length === length) {
        onComplete?.(pasted);
      }
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = clean;
    const nextValue = nextDigits.join("").slice(0, length);
    onChange(nextValue);

    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
    if (nextValue.length === length && !nextDigits.includes("")) {
      onComplete?.(nextValue);
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const nextDigits = [...digits];
        nextDigits[index] = "";
        onChange(nextDigits.join(""));
      } else if (index > 0) {
        const nextDigits = [...digits];
        nextDigits[index - 1] = "";
        onChange(nextDigits.join(""));
        inputsRef.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
    if (pasted.length === length) {
      onComplete?.(pasted);
    }
  }

  return (
    <motion.div
      animate={hasError ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className="flex items-center justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => (
        <motion.div
          key={index}
          animate={digit ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={{ duration: 0.18 }}
        >
          <input
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            disabled={disabled}
            value={digit}
            aria-label={`Digit OTP ke-${index + 1}`}
            onChange={(e) => updateAt(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            className={cn(
              "h-13 w-11 sm:h-14 sm:w-12 rounded-2xl border-2 text-center font-mono text-xl sm:text-2xl font-bold tabular-nums transition-all duration-150 focus:outline-none focus:-translate-y-0.5 focus:border-[#006BA0] focus:shadow-[0_3px_0_#006BA0]",
              hasError
                ? "border-[#0F2033] bg-[#F6C6C6] text-[#942929] shadow-[0_3px_0_#0F2033]"
                : digit
                  ? "border-[#0F2033] bg-[#FEE88C] text-[#0F2033] shadow-[0_3px_0_#0F2033]"
                  : "border-[#0F2033] bg-[#F8FAFC] text-[#0F2033] shadow-none hover:border-[#006BA0]"
            )}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
