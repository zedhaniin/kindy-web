"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  Droplets,
  Home,
  LayoutGrid,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  SquareCheck,
  Timer,
  Wallet,
  X,
} from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { FocusFloatingPill } from "@/components/focus/FocusFloatingPill";
import { FocusPipProvider } from "@/components/focus/FocusPipProvider";
import { FocusTimerProvider } from "@/components/focus/FocusTimerProvider";
import { cn } from "@/lib/utils";

const DESKTOP_GROUPS = [
  {
    label: "Utama",
    items: [{ href: "/home", label: "Home", icon: Home }],
  },
  {
    label: "Produktivitas",
    items: [
      { href: "/calendar", label: "Calendar", icon: Calendar },
      { href: "/task", label: "Task", icon: SquareCheck },
      { href: "/focus", label: "Focus", icon: Timer },
      { href: "/notes", label: "Notes", icon: NotebookPen },
    ],
  },
  {
    label: "Keseharian",
    items: [
      { href: "/wellness", label: "Wellness", icon: Droplets },
      { href: "/wallet", label: "Wallet", icon: Wallet },
    ],
  },
] as const;

const MOBILE_PRIMARY = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/task", label: "Task", icon: SquareCheck },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/notes", label: "Notes", icon: NotebookPen },
] as const;

const MENU_SHEET_ITEMS = [
  {
    href: "/calendar",
    label: "Calendar",
    desc: "Jadwal, deadline tugas & reminder",
    icon: Calendar,
    accentBg: "var(--brand-pastel)",
  },
  {
    href: "/wellness",
    label: "Wellness",
    desc: "Air minum, tidur, makan & olahraga",
    icon: Droplets,
    accentBg: "var(--mood-calm-bg)",
  },
  {
    href: "/wallet",
    label: "Wallet",
    desc: "Pemasukan, pengeluaran & tabungan",
    icon: Wallet,
    accentBg: "var(--mood-happy-bg)",
  },
] as const;

export function AppShell({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isMenuRoute =
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/wellness") ||
    pathname.startsWith("/wallet") ||
    pathname.startsWith("/settings");

  return (
    <FocusTimerProvider userId={userId}>
      <FocusPipProvider>
        <div className="flex min-h-screen w-full bg-bg-base text-text-primary">
      {/* Desktop Collapsible Sidebar (>= lg) */}
      <aside
        data-tour="main-nav"
        aria-label="Navigasi utama desktop"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-[var(--border-soft)] bg-bg-surface py-5 transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px] px-2.5" : "w-[240px] px-4"
        )}
      >
        <div className="space-y-6">
          <div
            className={cn(
              "flex items-center",
              collapsed ? "justify-center" : "justify-between px-1"
            )}
          >
            {!collapsed && (
              <Link href="/home" className="inline-flex items-center">
                <KindyBrandMark size="sm" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Lebarkan sidebar" : "Lipat sidebar"}
              title={collapsed ? "Lebarkan sidebar" : "Lipat sidebar"}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-ui)] bg-bg-surface text-text-secondary transition-colors hover:text-text-primary"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="space-y-5">
            {DESKTOP_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1.5">
                {!collapsed && (
                  <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                    {group.label}
                  </p>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all",
                          collapsed && "justify-center px-0",
                          active
                            ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-sm"
                            : "text-text-secondary hover:bg-bg-sunken hover:text-text-primary"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-[var(--border-soft)] pt-3">
          <Link
            href="/settings"
            title={collapsed ? "Account Settings" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all",
              collapsed && "justify-center px-0",
              pathname.startsWith("/settings")
                ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-sm"
                : "text-text-secondary hover:bg-bg-sunken hover:text-text-primary"
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Account Settings</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-28 lg:pb-10">
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          {children}
        </main>
      </div>

      {/* Mobile Floating Dock Opsi C (< lg) — 5 spacious slots >= 65px on 360px */}
      <nav
        data-tour="main-nav"
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-3 bottom-4 z-30 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="bento-card grid grid-cols-5 items-center rounded-[26px] border border-[var(--border-ui)] px-1.5 py-1.5">
          {MOBILE_PRIMARY.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center gap-0.5 py-1"
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full px-3.5 py-1.5 transition-colors",
                    active
                      ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "text-text-secondary"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span
                  className={cn(
                    "text-[11px] leading-tight",
                    active
                      ? "font-bold text-text-primary"
                      : "font-medium text-text-secondary"
                  )}
                >
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 w-1 rounded-full",
                    active ? "bg-[var(--brand-primary)]" : "bg-transparent"
                  )}
                />
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Buka menu fitur lainnya"
            className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-1"
          >
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-full px-3.5 py-1.5 transition-colors",
                menuOpen || isMenuRoute
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "text-text-secondary"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </span>
            <span
              className={cn(
                "text-[11px] leading-tight",
                menuOpen || isMenuRoute
                  ? "font-bold text-text-primary"
                  : "font-medium text-text-secondary"
              )}
            >
              Menu
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "h-1 w-1 rounded-full",
                isMenuRoute ? "bg-[var(--brand-primary)]" : "bg-transparent"
              )}
            />
          </button>
        </div>
      </nav>

      {/* Neo-Bento Bottom Sheet Menu (Mobile) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2033]/45 p-3 backdrop-blur-[2px] lg:hidden"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="bento-card w-full max-w-md rounded-3xl border border-[var(--border-ui)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-text-primary">
                    Menu Lainnya
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Pilih ruang yang mau kamu buka
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-ui)] bg-bg-surface text-text-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {MENU_SHEET_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="bento-interactive flex items-center gap-3.5 rounded-2xl p-3.5"
                    >
                      <span
                        style={{ backgroundColor: item.accentBg }}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] text-text-primary"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-text-primary">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-text-secondary">
                          {item.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-[var(--border-soft)] pt-3">
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="bento-interactive flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-text-primary"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Settings className="h-4 w-4 text-text-secondary" />
                    <span>Account Settings</span>
                  </span>
                  <span className="text-xs text-text-secondary">→</span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <FocusFloatingPill />
    </div>
      </FocusPipProvider>
    </FocusTimerProvider>
  );
}
