import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookHeart,
  CalendarHeart,
  FolderHeart,
  Layers,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { DailyCardWidget } from "@/components/dashboard/DailyCardWidget";
import { MoodCheckinCard } from "@/components/dashboard/MoodCheckinCard";
import { BentoCard, BentoGrid } from "@/components/magicui/BentoGrid";
import { SparksFeedList } from "@/components/magicui/SparksFeedList";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const data = await getDashboardData(user.id);

  const shortcuts = [
    {
      href: "/diary",
      title: "Tulis Diary",
      subtitle: "Ruang privat bebas AI",
      bg: "bg-pink text-white",
      icon: BookHeart,
    },
    {
      href: "/ideas",
      title: "Idea Dump",
      subtitle: "Tuang isi kepala",
      bg: "bg-sky text-stage-950",
      icon: Lightbulb,
    },
    {
      href: "/flashcards",
      title: "Flashcard",
      subtitle: "Belajar santai",
      bg: "bg-mint text-stage-950",
      icon: Layers,
    },
    {
      href: "/vault",
      title: "Folder & PDF",
      subtitle: "Scan & dokumen",
      bg: "bg-peach text-stage-950",
      icon: FolderHeart,
    },
  ];

  return (
    <div className="space-y-6">
      <AnimatedContent distance={18}>
        <BentoGrid>
          {/* Tile 1: Greeting & Mood Check-in (2 columns on md+) */}
          <BentoCard className="md:col-span-2 bg-white">
            <MoodCheckinCard
              userName={user.name}
              greeting={data.greeting}
              initialMood={data.todayMood?.mood ?? null}
              initialNote={data.todayMood?.note ?? null}
            />
          </BentoCard>

          {/* Tile 2: Daily Encouragement Card */}
          <BentoCard className="bg-white">
            <DailyCardWidget
              card={data.dailyClaim?.card ?? null}
              isNewToday={data.dailyClaim?.isNewToday ?? false}
              bonusSparks={data.dailyClaim?.bonusSparks ?? 0}
            />
          </BentoCard>

          {/* Tile 3: Quick Safe Space Shortcuts */}
          <BentoCard className="bg-white">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-blue-600 px-3 py-1 font-mono text-[11px] font-black text-white">
                RUANG CEPAT
              </span>
              <h2 className="mt-3 font-display text-xl font-black text-stage-950">
                Mau ngapain sekarang?
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {shortcuts.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex flex-col justify-between rounded-2xl border-2 border-stage-950 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] ${item.bg}`}
                    >
                      <Icon className="h-5 w-5" />
                      <div className="mt-3">
                        <p className="font-display text-sm font-black leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[10px] font-bold opacity-85">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </BentoCard>

          {/* Tile 4: Dompet Sparks + Magic UI SparksFeedList */}
          <BentoCard className="bg-white">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-sunny px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  KINDNESS SPARKS
                </span>
                <p className="mt-2 font-display text-3xl font-black text-stage-950">
                  {data.sparksBalance}{" "}
                  <span className="text-sm font-bold text-slate-500">Sparks</span>
                </p>
              </div>
              <Link
                href="/cards"
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-stage-950 bg-red-500 px-3.5 py-2 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
              >
                <span>Gacha</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4">
              <p className="mb-2 font-mono text-[10px] font-black uppercase tracking-wider text-slate-500">
                Aktivitas Terbaru
              </p>
              <SparksFeedList items={data.recentSparks} />
            </div>
          </BentoCard>

          {/* Tile 5: Gentle Schedule Preview */}
          <BentoCard className="bg-white">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-mint px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                  <CalendarHeart className="h-3.5 w-3.5" />
                  PENGINGAT LEMBUT
                </span>
                <Link
                  href="/calendar"
                  className="text-xs font-black text-blue-600 hover:underline"
                >
                  Lihat Semua →
                </Link>
              </div>

              <div className="mt-4 space-y-2.5">
                {data.upcomingReminders.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-slate-50 p-5 text-center">
                    <p className="text-sm font-extrabold text-stage-950">
                      Jadwalmu masih lega hari ini 🌿
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Nggak apa-apa dipakai buat napas dan istirahat sebentar.
                    </p>
                    <Link
                      href="/calendar"
                      className="mt-3 inline-flex items-center gap-1 rounded-xl border-2 border-stage-950 bg-sunny px-3 py-1.5 text-xs font-black"
                    >
                      + Tambah Pengingat
                    </Link>
                  </div>
                ) : (
                  data.upcomingReminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="rounded-2xl border-2 border-stage-950 bg-sky/35 px-3.5 py-2.5"
                    >
                      <p className="text-xs font-black text-stage-950">
                        {rem.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] font-bold text-slate-600">
                        {new Intl.DateTimeFormat("id-ID", {
                          timeZone: "Asia/Jakarta",
                          dateStyle: "medium",
                          timeStyle: "short",
                        }).format(new Date(rem.dueAt))}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </BentoCard>
        </BentoGrid>
      </AnimatedContent>
    </div>
  );
}
