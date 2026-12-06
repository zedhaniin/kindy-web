"use client";

import confetti from "canvas-confetti";

const BRIGHT_CONFETTI_COLORS = [
  "#FFE600",
  "#2563EB",
  "#EF4444",
  "#00E59B",
  "#FF4D8D",
  "#00D4FF",
];

export function fireKindyConfetti(intensity: "gentle" | "celebration" = "celebration") {
  if (typeof window === "undefined") return;

  if (intensity === "gentle") {
    void confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.65 },
      colors: BRIGHT_CONFETTI_COLORS,
    });
    return;
  }

  void confetti({
    particleCount: 70,
    angle: 60,
    spread: 60,
    origin: { x: 0.1, y: 0.7 },
    colors: BRIGHT_CONFETTI_COLORS,
  });
  void confetti({
    particleCount: 70,
    angle: 120,
    spread: 60,
    origin: { x: 0.9, y: 0.7 },
    colors: BRIGHT_CONFETTI_COLORS,
  });
}
