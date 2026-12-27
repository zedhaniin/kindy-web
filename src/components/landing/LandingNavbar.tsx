"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { KindyLogo } from "@/components/brand/KindyBrandMark";
import { useTheme } from "@/components/theme/ThemeProvider";

export function LandingNavbar({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(t);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="sticky top-0 z-30 -mx-4 bg-[var(--bg-base)]/85 px-4 pt-3 pb-3 backdrop-blur-sm sm:-mx-8 sm:px-8 sm:pt-4 sm:pb-3.5">
      <header className="bento-card mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3">
        <Link href="/" className="inline-flex shrink-0 items-center">
          <KindyLogo size="sm" />
        </Link>

        <nav
          aria-label="Navigasi landing"
          className="hidden items-center gap-6 text-xs font-semibold text-text-secondary md:flex"
        >
          <a
            href="#cara-kerja"
            className="transition-colors hover:text-text-primary"
          >
            Tentang
          </a>
          <a href="#fitur" className="transition-colors hover:text-text-primary">
            Demonstrasi
          </a>
          <a
            href="#privasi"
            className="transition-colors hover:text-text-primary"
          >
            Privasi
          </a>
          <a href="#faq" className="transition-colors hover:text-text-primary">
            FAQ
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            title={isDark ? "Mode Terang" : "Mode Dark Slate"}
            className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-text-primary"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isLoggedIn ? (
            <Link
              href="/home"
              className="rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              Buka Home
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="bento-interactive rounded-xl px-3.5 py-2 text-xs font-semibold text-text-primary sm:px-4"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 sm:px-4 dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                Mulai Gratis
              </Link>
            </>
          )}
        </div>
      </header>
    </div>
  );
}
