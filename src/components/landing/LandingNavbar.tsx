"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp } from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { cn } from "@/lib/utils";

export function LandingNavbar({
  isLoggedIn,
  onScrollToTop,
}: {
  isLoggedIn: boolean;
  onScrollToTop?: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [scrolledDown, setScrolledDown] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const [peekOpen, setPeekOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      setScrolledDown(y > 85);

      const footer = document.querySelector("[data-gsap-footer]");
      if (footer) {
        const rect = footer.getBoundingClientRect();
        setAtBottom(rect.top <= window.innerHeight - 140);
      } else {
        const nearDocBottom =
          window.innerHeight + y >= document.documentElement.scrollHeight - 240;
        setAtBottom(nearDocBottom);
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  const isCollapsed = scrolledDown && !peekOpen;

  return (
    <>
      {/* Minimalist Floating Top Pills: left & right pills tuck smoothly into center logo on scroll */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-8 sm:pt-4">
        <div
          onMouseLeave={() => setPeekOpen(false)}
          className="mx-auto flex max-w-6xl items-center justify-between gap-2"
        >
          {/* Left Floating Pills */}
          <motion.nav
            aria-label="Tautan info"
            aria-hidden={isCollapsed}
            initial={false}
            animate={
              shouldReduceMotion
                ? { opacity: isCollapsed ? 0 : 1 }
                : {
                    x: isCollapsed ? 76 : 0,
                    scale: isCollapsed ? 0.65 : 1,
                    opacity: isCollapsed ? 0 : 1,
                  }
            }
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2",
              isCollapsed ? "pointer-events-none" : "pointer-events-auto"
            )}
          >
            <a
              href="#faq"
              tabIndex={isCollapsed ? -1 : 0}
              className="rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
            >
              FAQ
            </a>
            <a
              href="#cerita"
              tabIndex={isCollapsed ? -1 : 0}
              className="hidden rounded-full border-[1.5px] border-[#0F2033] bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:inline-flex sm:px-4"
            >
              TENTANG
            </a>
          </motion.nav>

          {/* Center Floating Brand Mark (sits above tucked pills; hover peeks nav back out) */}
          <motion.a
            href="#top"
            onClick={(e) => {
              if (onScrollToTop) {
                e.preventDefault();
                onScrollToTop();
              }
            }}
            onMouseEnter={() => {
              if (scrolledDown) setPeekOpen(true);
            }}
            onFocus={() => {
              if (scrolledDown) setPeekOpen(true);
            }}
            animate={
              shouldReduceMotion
                ? undefined
                : { scale: isCollapsed ? 1.08 : 1 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            aria-label="Kindy — Kembali ke atas"
            className="pointer-events-auto relative z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] shadow-[0_6px_18px_-6px_rgba(15,32,51,0.22)] transition-transform hover:scale-105 active:scale-[0.95] sm:h-11 sm:w-11"
          >
            <KindyBrandMark size="sm" showWordmark={false} />
          </motion.a>

          {/* Right Auth Pills */}
          <motion.div
            aria-hidden={isCollapsed}
            initial={false}
            animate={
              shouldReduceMotion
                ? { opacity: isCollapsed ? 0 : 1 }
                : {
                    x: isCollapsed ? -76 : 0,
                    scale: isCollapsed ? 0.65 : 1,
                    opacity: isCollapsed ? 0 : 1,
                  }
            }
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2",
              isCollapsed ? "pointer-events-none" : "pointer-events-auto"
            )}
          >
            {isLoggedIn ? (
              <Link
                href="/home"
                tabIndex={isCollapsed ? -1 : 0}
                className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
              >
                BUKA HOME
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  tabIndex={isCollapsed ? -1 : 0}
                  className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
                >
                  MASUK
                </Link>
                <Link
                  href="/register"
                  tabIndex={isCollapsed ? -1 : 0}
                  className="whitespace-nowrap rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#0F2033] transition-transform hover:-translate-y-0.5 active:scale-[0.97] sm:px-4 sm:text-xs"
                >
                  GABUNG
                </Link>
              </>
            )}
          </motion.div>
        </div>
      </header>

      {/* Bottom Sticky Floating Pill: morphs into "Kembali ke atas ↑" when reaching the footer */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <AnimatePresence mode="wait" initial={false}>
          {atBottom ? (
            <motion.a
              key="floating-top"
              href="#top"
              onClick={(e) => {
                if (onScrollToTop) {
                  e.preventDefault();
                  onScrollToTop();
                }
              }}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-5 py-2.5 text-xs font-bold text-[#0F2033] shadow-[0_6px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <span>Kembali ke atas</span>
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
            </motion.a>
          ) : (
            <motion.div
              key="floating-cta"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="pointer-events-auto"
            >
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#0F2033] bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C] shadow-[0_12px_28px_-8px_rgba(15,32,51,0.45)] transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
              >
                <span>
                  {isLoggedIn ? "Buka Ruang Kindy" : "Mulai Gratis Sekarang"}
                </span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
