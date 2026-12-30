"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  Calendar,
  Droplets,
  Flame,
  Home,
  LayoutGrid,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  SquareCheck,
  Timer,
  Wallet,
  X,
} from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { FocusFloatingPill } from "@/components/focus/FocusFloatingPill";
import { FocusPipProvider } from "@/components/focus/FocusPipProvider";
import { FocusTimerProvider } from "@/components/focus/FocusTimerProvider";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { getXpNeededForLevel } from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

export interface AppShellUserSummary {
  username: string;
  fullName: string;
  avatarUrl: string | null;
  currentStreak: number;
  petLevel: number;
  petXp: number;
}

export interface AppShellNotificationItem {
  id: string;
  title: string;
  body: string;
  actionUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

const AppNotificationContext = createContext<{
  unreadCount: number;
  toggleNotifications: () => void;
}>({
  unreadCount: 0,
  toggleNotifications: () => {},
});

export function useAppNotifications() {
  return useContext(AppNotificationContext);
}

const DESKTOP_GROUPS = [
  {
    label: "Utama",
    items: [
      { href: "/home", label: "Home", icon: Home },
      { href: "/pet", label: "Lemari Kindy", icon: Sparkles },
    ],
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

const MENU_SHEET_ITEMS = [
  {
    href: "/notes",
    label: "Notes",
    desc: "Catatan privat & folder bebas AI",
    icon: NotebookPen,
    accentBg: "#FED6B8",
  },
  {
    href: "/calendar",
    label: "Calendar",
    desc: "Kalender mood, jadwal & pengingat",
    icon: Calendar,
    accentBg: "#C6E8F8",
  },
  {
    href: "/wellness",
    label: "Wellness",
    desc: "Air minum, makan, tidur & gerak",
    icon: Droplets,
    accentBg: "#C6E8D6",
  },
  {
    href: "/wallet",
    label: "Wallet",
    desc: "Pemasukan, pengeluaran & kantong",
    icon: Wallet,
    accentBg: "#FEE88C",
  },
] as const;

export function AppShell({
  userId,
  userSummary,
  initialNotifications = [],
  initialUnreadCount = 0,
  children,
}: {
  userId: string;
  userSummary?: AppShellUserSummary;
  initialNotifications?: AppShellNotificationItem[];
  initialUnreadCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] =
    useState<AppShellNotificationItem[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [showMobileProgress, setShowMobileProgress] = useState(true);
  const shouldReduceMotion = useReducedMotion();
  const scrollTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const suppressUntilRef = useRef(0);

  useEffect(() => {
    function handleScroll() {
      const now = performance.now();
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollYRef.current);
      lastScrollYRef.current = currentY;

      if (now < suppressUntilRef.current) return;

      if (currentY < 8) {
        if (scrollTimerRef.current !== null) {
          window.clearTimeout(scrollTimerRef.current);
          scrollTimerRef.current = null;
        }
        setShowMobileProgress(true);
        return;
      }

      if (delta < 2) return;

      suppressUntilRef.current = now + 180;
      setShowMobileProgress(false);

      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        suppressUntilRef.current = performance.now() + 280;
        setShowMobileProgress(true);
      }, 450);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const xpNeeded = userSummary
    ? getXpNeededForLevel(userSummary.petLevel)
    : 50;
  const xpPct = userSummary
    ? Math.min(100, Math.round((userSummary.petXp / Math.max(1, xpNeeded)) * 100))
    : 0;
  const initialLetter =
    userSummary?.fullName?.trim().charAt(0).toUpperCase() ||
    userSummary?.username?.charAt(0).toUpperCase() ||
    "K";

  const isMenuRoute =
    pathname.startsWith("/notes") ||
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/wellness") ||
    pathname.startsWith("/wallet") ||
    pathname.startsWith("/settings");

  async function handleToggleNotifications() {
    const nextOpen = !notifOpen;
    setNotifOpen(nextOpen);
    if (!nextOpen) return;

    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = (await res.json()) as {
          notifications?: AppShellNotificationItem[];
        };
        if (Array.isArray(data.notifications)) {
          setNotifs(data.notifications);
        }
      }
      if (unreadCount > 0) {
        setUnreadCount(0);
        setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
        await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
      }
    } catch {
      // Ignore transient network errors
    }
  }

  return (
    <AppNotificationContext.Provider
      value={{
        unreadCount,
        toggleNotifications: () => {
          void handleToggleNotifications();
        },
      }}
    >
      <FocusTimerProvider userId={userId}>
        <FocusPipProvider>
          <div className="flex min-h-screen w-full flex-col bg-[#FBF7F0] text-[#0F2033] lg:flex-row">
            {/* Desktop Collapsible Sidebar (>= lg) */}
            <aside
              data-tour="main-nav"
              aria-label="Navigasi utama desktop"
              className={cn(
                "sticky top-0 z-30 hidden h-screen shrink-0 flex-col justify-between border-r-2 border-[#0F2033] bg-[#F8FAFC] py-5 transition-[width] duration-200 lg:flex",
                collapsed ? "w-[80px] px-2.5" : "w-[252px] px-4"
              )}
            >
              <div className="space-y-6">
                <div
                  className={cn(
                    "flex items-center gap-2",
                    collapsed ? "flex-col justify-center" : "justify-between px-1"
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
                    className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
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
                      <p className="px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#3C5269]">
                        {group.label}
                      </p>
                    )}
                    <div className="space-y-1.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                              "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-bold transition-all",
                              collapsed && "justify-center px-0",
                              active
                                ? "border-2 border-[#0F2033] bg-[#FEE88C] text-[#0F2033] shadow-[0_3px_0_#0F2033]"
                                : "border-2 border-transparent text-[#3C5269] hover:border-[#0F2033] hover:bg-[#FBF7F0] hover:text-[#0F2033] hover:shadow-[0_2px_0_#0F2033]"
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

            <div className="border-t-2 border-[#0F2033] pt-3">
              <Link
                href="/settings"
                title={collapsed ? "Account Settings" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-bold transition-all",
                  collapsed && "justify-center px-0",
                  pathname.startsWith("/settings")
                    ? "border-2 border-[#0F2033] bg-[#C6E8F8] text-[#0F2033] shadow-[0_3px_0_#0F2033]"
                    : "border-2 border-transparent text-[#3C5269] hover:border-[#0F2033] hover:bg-[#FBF7F0] hover:text-[#0F2033] hover:shadow-[0_2px_0_#0F2033]"
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Account Settings</span>}
              </Link>
            </div>
          </aside>

          {/* Mobile Sticky Colored Navbar Card (< lg) across ALL app pages */}
          <header className="sticky top-0 z-20 rounded-b-[26px] border-x-2 border-b-2 border-[#0F2033] bg-[#006BA0] px-4 pt-3 pb-3.5 text-[#F8FAFC] shadow-[0_5px_0_#0F2033] lg:hidden">
            <div className="flex items-center justify-between gap-2.5">
              {/* Left: User Avatar + Profile / Brand Link */}
              {userSummary ? (
                <Link
                  href="/settings"
                  className="flex min-w-0 items-center gap-2.5 hover:opacity-90"
                >
                  {userSummary.avatarUrl ? (
                    <Image
                      src={userSummary.avatarUrl}
                      alt={userSummary.fullName}
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-full border-2 border-[#0F2033] object-cover shadow-[0_2px_0_#0F2033]"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FEE88C] font-[family-name:var(--font-titan)] text-base text-[#0F2033] shadow-[0_2px_0_#0F2033]">
                      {initialLetter}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-[family-name:var(--font-fredoka)] text-sm font-bold leading-tight text-[#F8FAFC]">
                      @{userSummary.username}
                    </p>
                    <p className="text-[10px] font-bold text-[#C6E8F8]">
                      Edit Profil · Kindy
                    </p>
                  </div>
                </Link>
              ) : (
                <Link href="/home" className="inline-flex items-center">
                  <KindyBrandMark size="sm" />
                </Link>
              )}

              {/* Right: Streak + Notification Bell + Settings */}
              <div className="flex shrink-0 items-center gap-2">
                {userSummary && (
                  <Link
                    href="/pet"
                    aria-label={`Streak ${userSummary.currentStreak} hari`}
                    className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                  >
                    <Flame className="h-3.5 w-3.5 text-[#D97706]" />
                    <span>{userSummary.currentStreak}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => void handleToggleNotifications()}
                  aria-label="Buka notifikasi"
                  className="bento-interactive relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-[#0F2033] bg-[#FEE88C]" />
                  )}
                </button>

                <Link
                  href="/settings"
                  aria-label="Account Settings"
                  className="bento-interactive inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
                >
                  <Settings className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Embedded Compact Level + XP Strip (collapses smoothly while scrolling, returns when stopped) */}
            {userSummary && (
              <motion.div
                initial={false}
                animate={
                  showMobileProgress
                    ? { height: "auto", opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                }
                className="overflow-hidden"
              >
                <div className="mt-2.5 border-t border-[#C6E8F8]/25 pt-2">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#F8FAFC]">
                      <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0F2033]">
                        Lv {userSummary.petLevel}
                      </span>
                      <span className="text-[#C6E8F8]">Progres Harian</span>
                    </span>
                    <span className="font-mono text-[10px] font-extrabold tabular-nums text-[#F8FAFC]">
                      {userSummary.petXp} / {xpNeeded} XP
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] p-0.5">
                    <div
                      style={{ width: `${Math.max(6, xpPct)}%` }}
                      className="h-full rounded-full bg-[#FEE88C] transition-all duration-300"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </header>

          {/* Global Notification Panel (Desktop sidebar anchor or Mobile top-right) */}
          <AnimatePresence>
            {notifOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setNotifOpen(false)}
                  className="fixed inset-0 z-40"
                />
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  role="dialog"
                  aria-label="Pusat Notifikasi Kindy"
                  className="fixed right-4 top-16 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-[24px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_6px_0_#0F2033] lg:right-8 lg:top-20"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C]">
                        <Bell className="h-3.5 w-3.5 text-[#0F2033]" />
                      </span>
                      <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                        Pengingat &amp; Info
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Tutup notifikasi"
                      className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#FBF7F0] text-[#0F2033]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {notifs.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-[#0F2033]/35 bg-[#FBF7F0] px-3.5 py-5 text-center text-xs font-medium text-[#3C5269]">
                      Belum ada notifikasi baru. Semuanya aman terkendali.
                    </div>
                  ) : (
                    <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {notifs.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-2xl border-[1.5px] border-[#0F2033] bg-[#FBF7F0] p-3 text-xs"
                        >
                          {n.actionUrl ? (
                            <Link
                              href={n.actionUrl}
                              onClick={() => setNotifOpen(false)}
                              className="block hover:opacity-85"
                            >
                              <p className="font-bold text-[#0F2033]">
                                {n.title}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#3C5269]">
                                {n.body}
                              </p>
                            </Link>
                          ) : (
                            <>
                              <p className="font-bold text-[#0F2033]">
                                {n.title}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#3C5269]">
                                {n.body}
                              </p>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Main Content Area */}
          <div className="flex min-w-0 flex-1 flex-col pb-28 lg:pb-10">
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-7">
              {children}
            </main>
          </div>

          {/* Mobile Floating 5-Slot Dock with Raised Center Mascot Emblems (< lg) */}
          <nav
            data-tour="main-nav"
            aria-label="Navigasi bawah mobile"
            className="fixed inset-x-3 bottom-3.5 z-30 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            <div className="grid grid-cols-5 items-end rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-2 pt-1.5 pb-1.5 shadow-[0_5px_0_#0F2033]">
              {/* Slot 1: Home */}
              {(
                [
                  { href: "/home", label: "Home", icon: Home },
                  { href: "/task", label: "Task", icon: SquareCheck },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex flex-col items-center justify-center gap-0.5 py-0.5"
                  >
                    <span
                      className={cn(
                        "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-all",
                        active
                          ? "border-[1.5px] border-[#0F2033] bg-[#FEE88C] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                          : "text-[#3C5269]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={cn(
                        "text-[10px] leading-tight",
                        active
                          ? "font-extrabold text-[#0F2033]"
                          : "font-semibold text-[#3C5269]"
                      )}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              {/* Slot 3 (Center): Raised Circular Pet Medallion */}
              <Link
                href="/pet"
                aria-label="Buka Lemari Kindy"
                className="flex flex-col items-center justify-end gap-0.5"
              >
                <span
                  className={cn(
                    "-mt-7 inline-flex h-13 w-13 items-center justify-center overflow-hidden rounded-full border-2 border-[#0F2033] shadow-[0_4px_0_#0F2033] transition-transform active:translate-y-0.5",
                    pathname.startsWith("/pet")
                      ? "bg-[#FEE88C]"
                      : "bg-[#AEE2FA]"
                  )}
                >
                  <MoodPeekMonster outlined size={42} className="-mb-2" />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    pathname.startsWith("/pet")
                      ? "font-extrabold text-[#0F2033]"
                      : "font-semibold text-[#3C5269]"
                  )}
                >
                  Kindy
                </span>
              </Link>

              {/* Slot 4: Focus */}
              <Link
                href="/focus"
                className="flex flex-col items-center justify-center gap-0.5 py-0.5"
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-all",
                    pathname.startsWith("/focus")
                      ? "border-[1.5px] border-[#0F2033] bg-[#FEE88C] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                      : "text-[#3C5269]"
                  )}
                >
                  <Timer className="h-4 w-4" />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    pathname.startsWith("/focus")
                      ? "font-extrabold text-[#0F2033]"
                      : "font-semibold text-[#3C5269]"
                  )}
                >
                  Focus
                </span>
              </Link>

              {/* Slot 5: Menu Sheet */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-label="Buka menu fitur lainnya"
                className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-0.5"
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-all",
                    menuOpen || isMenuRoute
                      ? "border-[1.5px] border-[#0F2033] bg-[#C6E8F8] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                      : "text-[#3C5269]"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    menuOpen || isMenuRoute
                      ? "font-extrabold text-[#0F2033]"
                      : "font-semibold text-[#3C5269]"
                  )}
                >
                  Menu
                </span>
              </button>
            </div>
          </nav>

          {/* Bottom Sheet Menu (Mobile v4.0) */}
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
                  className="w-full max-w-md rounded-[28px] border-2 border-[#0F2033] bg-[#FBF7F0] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_6px_0_#0F2033]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                        Ruang Lainnya
                      </h2>
                      <p className="text-xs font-medium text-[#3C5269]">
                        Pilih halaman yang mau dibuka
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMenuOpen(false)}
                      aria-label="Tutup menu"
                      className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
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
                          className="bento-interactive flex items-center gap-3.5 rounded-2xl bg-[#F8FAFC] p-3.5"
                        >
                          <span
                            style={{ backgroundColor: item.accentBg }}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#0F2033] text-[#0F2033]"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                              {item.label}
                            </p>
                            <p className="truncate text-xs text-[#3C5269]">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-4 border-t-2 border-[#0F2033] pt-3">
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="bento-interactive flex items-center justify-between rounded-full bg-[#F8FAFC] px-4 py-3 text-sm font-bold text-[#0F2033]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Settings className="h-4 w-4 text-[#006BA0]" />
                        <span>Account Settings</span>
                      </span>
                      <span className="text-xs text-[#3C5269]">→</span>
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
    </AppNotificationContext.Provider>
  );
}
