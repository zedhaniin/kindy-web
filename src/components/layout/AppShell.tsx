"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BedDouble,
  Bell,
  Calendar,
  Droplets,
  Home,
  LayoutGrid,
  NotebookPen,
  PanelLeftClose,
  Settings,
  SquareCheck,
  Timer,
  Wallet,
  X,
} from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { KindyMonsterFace2D } from "@/components/brand/KindyMonster2DAssets";
import { FocusFloatingPill } from "@/components/focus/FocusFloatingPill";
import { FocusPipProvider } from "@/components/focus/FocusPipProvider";
import { FocusTimerProvider } from "@/components/focus/FocusTimerProvider";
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
      { href: "/pet", label: "Kamar Kindy", icon: BedDouble },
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
    accentBg: "#E9F6FE",
    accentBorder: "#7EBCE0",
  },
  {
    href: "/calendar",
    label: "Calendar",
    desc: "Kalender mood, jadwal & pengingat",
    icon: Calendar,
    accentBg: "#E9F6FE",
    accentBorder: "#7EBCE0",
  },
  {
    href: "/wellness",
    label: "Wellness",
    desc: "Air minum, makan, tidur & gerak",
    icon: Droplets,
    accentBg: "#E9F6FE",
    accentBorder: "#7EBCE0",
  },
  {
    href: "/wallet",
    label: "Wallet",
    desc: "Pemasukan, pengeluaran & kantong",
    icon: Wallet,
    accentBg: "#E9F6FE",
    accentBorder: "#7EBCE0",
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
          <div className="flex min-h-screen w-full flex-col bg-[#EAF1F7] text-[#0F2033] lg:flex-row">
            {/* Desktop Collapsible Sidebar (>= lg) */}
            <aside
              data-tour="main-nav"
              aria-label="Navigasi utama desktop"
              className={cn(
                "sticky top-0 z-30 hidden h-screen shrink-0 flex-col justify-between overflow-y-auto border-r-2 border-[#DCE6F0] bg-[#FCFEFF] py-4 transition-[width] duration-200 lg:flex",
                collapsed ? "w-[80px] px-2.5" : "w-[252px] px-4"
              )}
            >
              <div className="space-y-4">
                <div
                  className={cn(
                    "flex items-center gap-2",
                    collapsed ? "justify-center" : "justify-between px-1"
                  )}
                >
                  {collapsed ? (
                    <button
                      type="button"
                      onClick={() => setCollapsed(false)}
                      aria-label="Lebarkan sidebar"
                      title="Lebarkan sidebar"
                      className="inline-flex cursor-pointer items-center justify-center rounded-[14px] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006BA0]"
                    >
                      <KindyBrandMark
                        size="sm"
                        showWordmark={false}
                        iconSize={36}
                      />
                    </button>
                  ) : (
                    <>
                      <Link href="/home" className="inline-flex items-center">
                        <KindyBrandMark size="sm" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setCollapsed(true)}
                        aria-label="Lipat sidebar"
                        title="Lipat sidebar"
                        className="duo-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                      >
                        <PanelLeftClose className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

              <nav className="space-y-3.5">
                {DESKTOP_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-1">
                    {!collapsed && (
                      <p className="px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#3C5269]">
                        {group.label}
                      </p>
                    )}
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                              "flex items-center gap-3 rounded-full px-3.5 py-2 text-sm font-bold transition-colors",
                              collapsed && "justify-center px-0",
                              active
                                ? "duo-card-active rounded-full text-[#004E75]"
                                : "border-2 border-transparent text-[#3C5269] hover:border-[#DCE6F0] hover:bg-[#E9F6FE]/70 hover:text-[#004E75]"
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

            <div className="mt-4 shrink-0 border-t-[1.5px] border-[#E6EEF5] pt-3">
              <Link
                href="/settings"
                title={collapsed ? "Account Settings" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3.5 py-2 text-sm font-bold transition-colors",
                  collapsed && "justify-center px-0",
                  pathname.startsWith("/settings")
                    ? "duo-card-active rounded-full text-[#004E75]"
                    : "border-2 border-transparent text-[#3C5269] hover:border-[#DCE6F0] hover:bg-[#E9F6FE]/70 hover:text-[#004E75]"
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Account Settings</span>}
              </Link>
            </div>
          </aside>

          {/* Mobile Sticky Light Floating Pill Header (< lg) */}
          <div className="sticky top-0 z-20 bg-[#EAF1F7]/90 px-3 pt-2.5 pb-1.5 backdrop-blur-sm lg:hidden">
            <header className="duo-card mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-2">
              {/* Left: Compact User Avatar + @username */}
              {userSummary ? (
                <Link
                  href="/settings"
                  className="flex min-w-0 items-center gap-2 rounded-full pr-1 transition-opacity hover:opacity-80"
                >
                  {userSummary.avatarUrl ? (
                    <Image
                      src={userSummary.avatarUrl}
                      alt={userSummary.fullName}
                      width={32}
                      height={32}
                      className="h-8 w-8 shrink-0 rounded-full border-2 border-[#7A94AC] object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#7EBCE0] bg-[#E4F5FE] font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#004E75]">
                      {initialLetter}
                    </span>
                  )}
                  <span className="truncate font-mono text-xs font-extrabold text-[#0F2033]">
                    @{userSummary.username}
                  </span>
                </Link>
              ) : (
                <Link href="/home" className="inline-flex items-center pl-1">
                  <KindyBrandMark size="sm" />
                </Link>
              )}

              {/* Right: Notification Bell + Settings */}
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleToggleNotifications()}
                  aria-label="Buka notifikasi"
                  className="duo-btn-secondary relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border border-[#FCFEFF] bg-[#006BA0]" />
                  )}
                </button>

                <Link
                  href="/settings"
                  aria-label="Account Settings"
                  className="duo-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-full"
                >
                  <Settings className="h-4 w-4" />
                </Link>
              </div>
            </header>
          </div>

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
                  className="duo-card fixed right-4 top-[72px] z-50 w-[min(22rem,calc(100vw-2rem))] rounded-[24px] p-4 lg:right-8 lg:top-20"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#7EBCE0] bg-[#E4F5FE]">
                        <Bell className="h-3.5 w-3.5 text-[#006BA0]" />
                      </span>
                      <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                        Pengingat &amp; Info
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Tutup notifikasi"
                      className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {notifs.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-[#C4D4E4] bg-[#F3F7FB] px-3.5 py-5 text-center text-xs font-medium text-[#3C5269]">
                      Belum ada notifikasi baru. Semuanya aman terkendali.
                    </div>
                  ) : (
                    <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {notifs.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-2xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#F3F7FB] p-3 text-xs"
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
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-2.5 sm:px-6 lg:px-8 lg:pt-7">
              {children}
            </main>
          </div>

          {/* Mobile Floating 5-Slot Dock with Raised Center Mascot Emblems (< lg) */}
          <nav
            data-tour="main-nav"
            aria-label="Navigasi bawah mobile"
            className="fixed inset-x-3 bottom-3.5 z-30 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            <div className="duo-card grid grid-cols-5 items-end rounded-full px-2 pt-1.5 pb-1.5">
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
                        "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-colors",
                        active
                          ? "border-2 border-[#52B3EC] border-b-[3px] border-b-[#006BA0] bg-[#E4F5FE] text-[#004E75]"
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
                aria-label="Buka Kamar Kindy"
                className="flex flex-col items-center justify-end gap-0.5"
              >
                <span
                  className={cn(
                    "-mt-7 inline-flex h-13 w-13 items-center justify-center overflow-hidden rounded-full border-2 border-b-[4px] bg-[#52B3EC] transition-transform active:translate-y-[2px]",
                    pathname.startsWith("/pet")
                      ? "border-[#006BA0] border-b-[#004E75]"
                      : "border-[#2B87C2] border-b-[#006BA0]"
                  )}
                >
                  <KindyMonsterFace2D
                    size={48}
                    mood="icon"
                    title="Kamar Kindy"
                    className="h-full w-full"
                  />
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
                    "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-colors",
                    pathname.startsWith("/focus")
                      ? "border-2 border-[#52B3EC] border-b-[3px] border-b-[#006BA0] bg-[#E4F5FE] text-[#004E75]"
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
                    "inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-colors",
                    menuOpen || isMenuRoute
                      ? "border-2 border-[#006BA0] border-b-[3px] border-b-[#004E75] bg-[#E4F5FE] text-[#0F2033]"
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

          {/* Bottom Sheet Menu (Mobile v4.1) */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2033]/40 p-3 backdrop-blur-[2px] lg:hidden"
              >
                <motion.div
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={(e) => e.stopPropagation()}
                  className="duo-card w-full max-w-md rounded-[28px] bg-[#FCFEFF] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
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
                      className="duo-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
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
                          className="duo-card flex items-center gap-3.5 rounded-2xl p-3.5 transition-colors hover:bg-[#F3F7FB]"
                        >
                          <span
                            style={{
                              backgroundColor: item.accentBg,
                              borderColor: item.accentBorder,
                            }}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 text-[#006BA0]"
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

                  <div className="mt-4 border-t-2 border-[#DCE6F0] pt-3">
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="duo-btn-secondary flex items-center justify-between rounded-full px-4 py-3 text-sm font-bold"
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
