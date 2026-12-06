"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  BookHeart,
  CalendarHeart,
  FolderHeart,
  HelpCircle,
  Home,
  Layers,
  Lightbulb,
  LogOut,
  MoreHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DockNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
  activeText?: string;
  mobilePrimary?: boolean;
}

const NAV_ITEMS: DockNavItem[] = [
  {
    href: "/dashboard",
    label: "Beranda",
    icon: Home,
    activeBg: "bg-blue-600",
    activeText: "text-white",
    mobilePrimary: true,
  },
  {
    href: "/diary",
    label: "Diary",
    icon: BookHeart,
    activeBg: "bg-pink",
    activeText: "text-white",
    mobilePrimary: true,
  },
  {
    href: "/cards",
    label: "Cards",
    icon: Sparkles,
    activeBg: "bg-sunny",
    activeText: "text-stage-950",
    mobilePrimary: true,
  },
  {
    href: "/calendar",
    label: "Kalender",
    icon: CalendarHeart,
    activeBg: "bg-mint",
    activeText: "text-stage-950",
    mobilePrimary: true,
  },
  {
    href: "/ideas",
    label: "Idea Dump",
    icon: Lightbulb,
    activeBg: "bg-sky",
    activeText: "text-stage-950",
  },
  {
    href: "/flashcards",
    label: "Flashcard",
    icon: Layers,
    activeBg: "bg-peach",
    activeText: "text-stage-950",
  },
  {
    href: "/vault",
    label: "Folder & PDF",
    icon: FolderHeart,
    activeBg: "bg-red-500",
    activeText: "text-white",
  },
];

function DesktopDockIcon({
  item,
  isActive,
  mouseX,
}: {
  item: DockNavItem;
  isActive: boolean;
  mouseX: MotionValue<number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-130, 0, 130], [46, 62, 46]);
  const size = useSpring(sizeSync, { mass: 0.1, stiffness: 180, damping: 14 });
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-col items-center focus:outline-none"
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: -8, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.92 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-xl border-2 border-stage-950 bg-stage-950 px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-[2px_2px_0px_#2563eb]"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.div
        ref={ref}
        style={{ width: size, height: size }}
        whileTap={{ scale: 0.92 }}
        className={cn(
          "flex items-center justify-center rounded-2xl border-2 border-stage-950 transition-colors",
          isActive
            ? `${item.activeBg} ${item.activeText ?? "text-stage-950"} shadow-[3px_3px_0px_#090514]`
            : "bg-white text-stage-950 hover:bg-slate-100"
        )}
      >
        <Icon className="h-5 w-5 shrink-0" />
      </motion.div>

      {isActive && (
        <span className="mt-1 h-1.5 w-4 rounded-full bg-stage-950" />
      )}
    </Link>
  );
}

export function Dock() {
  const pathname = usePathname();
  const router = useRouter();
  const mouseX = useMotionValue(Infinity);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mobilePrimaryItems = NAV_ITEMS.filter((i) => i.mobilePrimary);
  const mobileExtraItems = NAV_ITEMS.filter((i) => !i.mobilePrimary);

  async function handleLogout() {
    setMobileMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop Floating Neo-Brutalist Dock */}
      <nav
        aria-label="Navigasi Utama Kindy"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-40 hidden sm:flex justify-center px-4"
      >
        <motion.div
          onMouseMove={(e) => mouseX.set(e.pageX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="pointer-events-auto flex h-[74px] items-end gap-3 rounded-[1.75rem] border-2 border-stage-950 bg-white/95 px-4 pb-2.5 backdrop-blur-md shadow-[6px_6px_0px_#090514]"
        >
          {NAV_ITEMS.map((item) => (
            <DesktopDockIcon
              key={item.href}
              item={item}
              isActive={
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href))
              }
              mouseX={mouseX}
            />
          ))}
        </motion.div>
      </nav>

      {/* Mobile App-Like Bottom Dock + Drawer */}
      <div className="fixed inset-x-0 bottom-3 z-40 px-3 sm:hidden">
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mb-3 max-w-md rounded-3xl border-2 border-stage-950 bg-white p-4 shadow-[6px_6px_0px_#090514]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Ruang Companion Lainnya
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="rounded-lg border-2 border-stage-950 bg-slate-100 p-1"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {mobileExtraItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-2xl border-2 border-stage-950 p-3 text-center text-[11px] font-black transition-transform active:scale-95",
                        active
                          ? `${item.activeBg} ${item.activeText ?? "text-stage-950"} shadow-[3px_3px_0px_#090514]`
                          : "bg-slate-50 text-stage-950"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2 border-t-2 border-dashed border-stage-950/15 pt-3">
                <Link
                  href="/onboarding?tour=1"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-stage-950 bg-sunny px-3 py-2 text-xs font-black"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>Panduan</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-stage-950 bg-red-500 px-3 py-2 text-xs font-black text-white"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <nav
          aria-label="Navigasi Mobile Kindy"
          className="mx-auto flex max-w-md items-center justify-around rounded-3xl border-2 border-stage-950 bg-white/95 px-2 py-2 backdrop-blur-md shadow-[5px_5px_0px_#090514]"
        >
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-black transition-all",
                  active
                    ? `${item.activeBg} ${item.activeText ?? "text-stage-950"} border-2 border-stage-950 shadow-[2px_2px_0px_#090514]`
                    : "text-stage-950"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-black transition-all",
              mobileMenuOpen
                ? "border-2 border-stage-950 bg-stage-950 text-white"
                : "text-stage-950"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span>Lainnya</span>
          </button>
        </nav>
      </div>
    </>
  );
}
