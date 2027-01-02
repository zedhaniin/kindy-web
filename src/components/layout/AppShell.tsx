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
import { IconTile, type IconTileTone } from "@/components/ui/IconTile";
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

const DESKTOP_GROUPS: ReadonlyArray<{
  label: string;
  items: ReadonlyArray<{
    href: string;
    label: string;
    icon: typeof Home;
    tone: IconTileTone;
    iconColor: string;
  }>;
}> = [
  {
    label: "Utama",
    items: [
      { href: "/home", label: "Home", icon: Home, tone: "sky", iconColor: "#006BA0" },
      { href: "/pet", label: "Kamar Kindy", icon: BedDouble, tone: "gold", iconColor: "#C48E00" },
    ],
  },
  {
    label: "Produktivitas",
    items: [
      { href: "/calendar", label: "Calendar", icon: Calendar, tone: "peach", iconColor: "#BE6830" },
      { href: "/task", label: "Task", icon: SquareCheck, tone: "lavender", iconColor: "#6E59D1" },
      { href: "/focus", label: "Focus", icon: Timer, tone: "sky", iconColor: "#196EA3" },
      { href: "/notes", label: "Notes", icon: NotebookPen, tone: "gold", iconColor: "#B38000" },
    ],
  },
  {
    label: "Keseharian",
    items: [
      { href: "/wellness", label: "Wellness", icon: Droplets, tone: "mint", iconColor: "#167943" },
      { href: "/wallet", label: "Wallet", icon: Wallet, tone: "coral", iconColor: "#B33838" },
    ],
  },
];

const MENU_SHEET_ITEMS: ReadonlyArray<{
  href: string;
  label: string;
  desc: string;
  icon: typeof NotebookPen;
  tone: IconTileTone;
}> = [
  {
    href: "/notes",
    label: "Notes",
    desc: "Catatan privat & folder pastel rapi",
    icon: NotebookPen,
    tone: "gold",
  },
  {
    href: "/calendar",
    label: "Calendar",
    desc: "Kalender mood, jadwal & pengingat",
    icon: Calendar,
    tone: "peach",
  },
  {
    href: "/wellness",
    label: "Wellness",
    desc: "Air minum, makan, tidur & gerak",
    icon: Droplets,
    tone: "mint",
  },
  {
    href: "/wallet",
    label: "Wallet",
    desc: "Pemasukan, pengeluaran & kantong",
    icon: Wallet,
    tone: "lavender",
  },
];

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
          <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#D8E7F3] text-[#0F2033] lg:flex-row">
            {/* Desktop Collapsible Sidebar (>= lg) */}
            <aside
              data-tour="main-nav"
              aria-label="Navigasi utama desktop"
              className={cn(
                "sticky top-0 z-30 hidden h-screen shrink-0 flex-col justify-between overflow-y-auto border-r-2 border-[#C5D6E6] bg-[#FCFEFF] py-4 transition-[width] duration-200 lg:flex",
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
                        <PanelLeftClose className="h-4 w-4" strokeWidth={2.2} />
                      </button>
                    </>
                  )}
                </div>

              <nav className="space-y-3.5">
                {DESKTOP_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-1">
                    {!collapsed && (
                      <p className="px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#3C5269]/80">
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
                              "flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-bold transition-all",
                              collapsed && "justify-center px-0",
                              active
                                ? "border-2 border-[#52B3EC] border-b-[4px] border-b-[#196EA3] bg-[#E1F3FE] text-[#00527D] active:translate-y-[2px] active:border-b-2"
                                : "border-2 border-transparent text-[#3C5269] hover:bg-[#EAF3FA] hover:text-[#0F2033]"
                            )}
                          >
                            {active ? (
                              <IconTile
                                icon={Icon}
                                tone={item.tone}
                                size="sm"
                                className="!h-7 !w-7 !rounded-xl"
                              />
                            ) : (
                              <span
                                style={{ color: item.iconColor }}
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center"
                              >
                                <Icon className="h-[19px] w-[19px]" strokeWidth={2.4} />
                              </span>
                            )}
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
                  "flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-bold transition-all",
                  collapsed && "justify-center px-0",
                  pathname.startsWith("/settings")
                    ? "border-2 border-[#52B3EC] border-b-[4px] border-b-[#196EA3] bg-[#E1F3FE] text-[#00527D] active:translate-y-[2px] active:border-b-2"
                    : "border-2 border-transparent text-[#3C5269] hover:bg-[#EAF3FA] hover:text-[#0F2033]"
                )}
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#006BA0]">
                  <Settings className="h-[19px] w-[19px]" strokeWidth={2.4} />
                </span>
                {!collapsed && <span>Account Settings</span>}
              </Link>
            </div>
          </aside>

          {/* Mobile Sticky Light Floating Pill Header (< lg) */}
          <div className="sticky top-0 z-20 bg-[#D8E7F3]/90 px-3 pt-2.5 pb-1.5 backdrop-blur-sm lg:hidden">
            <header className="kindy-surface-card mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-2">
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
                      className="h-8 w-8 shrink-0 rounded-full border-2 border-[#52B3EC] object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#52B3EC] bg-[#E1F3FE] font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#00527D]">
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
                  <Bell className="h-4 w-4 text-[#006BA0]" strokeWidth={2.3} />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border border-[#FCFEFF] bg-[#F77979]" />
                  )}
                </button>

                <Link
                  href="/settings"
                  aria-label="Account Settings"
                  className="duo-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-full"
                >
                  <Settings className="h-4 w-4 text-[#3C5269]" strokeWidth={2.3} />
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
                  className="kindy-surface-card fixed right-4 top-[72px] z-50 w-[min(22rem,calc(100vw-2rem))] rounded-[24px] p-4 shadow-[0_8px_24px_rgba(15,32,51,0.14)] lg:right-8 lg:top-20"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IconTile icon={Bell} tone="sky" size="sm" />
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
                    <div className="rounded-2xl border-2 border-dashed border-[#C5D6E6] bg-[#F4F8FC] px-3.5 py-5 text-center text-xs font-medium text-[#3C5269]">
                      Belum ada notifikasi baru. Semuanya aman terkendali.
                    </div>
                  ) : (
                    <ul className="kindy-grouped-list max-h-72 overflow-y-auto border border-[#E6EEF5]">
                      {notifs.map((n) => (
                        <li
                          key={n.id}
                          className="bg-[#FCFEFF] p-3 text-xs transition-colors hover:bg-[#F3F8FC]"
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

          {/* Mobile Floating 5-Slot Chunky-Playful Dock with Raised Center Mascot Medal (< lg) */}
          <nav
            data-tour="main-nav"
            aria-label="Navigasi bawah mobile"
            className="fixed inset-x-3 bottom-3.5 z-30 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            <div className="grid grid-cols-5 items-end rounded-[28px] border-2 border-[#C8D8E6] bg-[#FCFEFF] px-2 pt-1.5 pb-1.5 shadow-[0_6px_0_rgba(15,32,51,0.08)]">
              {/* Slot 1 & 2: Home & Task */}
              {(
                [
                  {
                    href: "/home",
                    label: "Home",
                    icon: Home,
                    color: "#006BA0",
                    activeBg: "#E1F3FE",
                    activeBorder: "#52B3EC",
                    activeLip: "#196EA3",
                  },
                  {
                    href: "/task",
                    label: "Task",
                    icon: SquareCheck,
                    color: "#6E59D1",
                    activeBg: "#EFEBFF",
                    activeBorder: "#9B87F5",
                    activeLip: "#6E59D1",
                  },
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
                      style={{
                        color: item.color,
                        ...(active
                          ? {
                              backgroundColor: item.activeBg,
                              borderColor: item.activeBorder,
                              borderBottomColor: item.activeLip,
                            }
                          : {}),
                      }}
                      className={cn(
                        "inline-flex items-center justify-center rounded-2xl px-3.5 py-1 transition-all",
                        active && "border-2 border-b-[3px]"
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
                    </span>
                    <span
                      className={cn(
                        "text-[10px] leading-tight",
                        active
                          ? "font-extrabold text-[#0F2033]"
                          : "font-bold text-[#3C5269]"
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
                    "-mt-7 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-b-[5px] bg-[#52B3EC] shadow-[0_3px_0_rgba(15,32,51,0.08)] transition-transform active:translate-y-[2px]",
                    pathname.startsWith("/pet")
                      ? "border-[#006BA0] border-b-[#003B5A]"
                      : "border-[#2891CE] border-b-[#196EA3]"
                  )}
                >
                  <KindyMonsterFace2D
                    size={52}
                    mood="icon"
                    title="Kamar Kindy"
                    className="h-full w-full"
                  />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    pathname.startsWith("/pet")
                      ? "font-extrabold text-[#00527D]"
                      : "font-bold text-[#3C5269]"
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
                    "inline-flex items-center justify-center rounded-2xl px-3.5 py-1 text-[#C48E00] transition-all",
                    pathname.startsWith("/focus") &&
                      "border-2 border-[#E3B210] border-b-[3px] border-b-[#C48E00] bg-[#FFF3BF] text-[#4A3200]"
                  )}
                >
                  <Timer className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    pathname.startsWith("/focus")
                      ? "font-extrabold text-[#0F2033]"
                      : "font-bold text-[#3C5269]"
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
                    "inline-flex items-center justify-center rounded-2xl px-3.5 py-1 text-[#167943] transition-all",
                    (menuOpen || isMenuRoute) &&
                      "border-2 border-[#167943] border-b-[3px] border-b-[#0F5A31] bg-[#DCF5E5] text-[#14532D]"
                  )}
                >
                  <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </span>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
                    menuOpen || isMenuRoute
                      ? "font-extrabold text-[#0F2033]"
                      : "font-bold text-[#3C5269]"
                  )}
                >
                  Menu
                </span>
              </button>
            </div>
          </nav>

          {/* Bottom Sheet Menu (Mobile) */}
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
                  className="kindy-surface-card w-full max-w-md rounded-[28px] bg-[#FCFEFF] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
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

                  <div className="kindy-grouped-list border border-[#E6EEF5]">
                    {MENU_SHEET_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#F3F8FC]"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <IconTile icon={item.icon} tone={item.tone} size="md" />
                          <div className="min-w-0">
                            <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                              {item.label}
                            </p>
                            <p className="truncate text-xs text-[#3C5269]">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                        <span className="kindy-tile-press inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-[#C8D8E6] border-b-[#9FB7CC] bg-[#FCFEFF] text-xs font-extrabold text-[#006BA0]">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 pt-1">
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="duo-btn-secondary flex items-center justify-between rounded-full px-4 py-3 text-sm font-bold"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Settings className="h-4 w-4 text-[#006BA0]" strokeWidth={2.3} />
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
