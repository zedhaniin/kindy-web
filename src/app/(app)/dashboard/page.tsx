import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookHeart,
  CalendarHeart,
  Droplets,
  FileText,
  Sparkles,
} from "lucide-react";
import { DailyCardWidget } from "@/components/dashboard/DailyCardWidget";
import { MochiPetCard } from "@/components/dashboard/MochiPetCard";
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
      href: "/cards",
      title: "Putar Gacha",
      subtitle: "Kartu penyemangat",
      bg: "bg-sunny text-stage-950",
      icon: Sparkles,
    },
    {
      href: "/notes",
      title: "Notes & PDF",
      subtitle: "Ide cepat & dokumen",
      bg: "bg-sky text-stage-950",
      icon: FileText,
    },
    {
      href: "/wellness",
      title: "Wellness",
      subtitle: "Minum, makan & gerak",
      bg: "bg-mint text-stage-950",
      icon: Droplets,
    },
  ];

  return (
    <div className="space-y-6">
      <AnimatedContent distance={18}>
        <BentoGrid>
          {/* Row 1 Left: User Mood Check-In (7 cols on xl, full width on md) */}
          <BentoCard className="md:col-span-2 xl:col-span-7 bg-white">
            <MoodCheckinCard
              userName={user.name}
              greeting={data.greeting}
              petType={data.petType}
              currentStreak={data.currentStreak}
              initialMood={data.todayMood?.mood ?? null}
              initialNote={data.todayMood?.note ?? null}
              weeklyStrip={data.weeklyMoodStrip}
              moodJar={data.moodJar}
            />
          </BentoCard>

          {/* Row 1 Right: Kindy Streak Pet with independent Pet Mood (5 cols on xl, full width on md) */}
          <BentoCard className="md:col-span-2 xl:col-span-5 bg-white">
            <MochiPetCard
              initialPetName={data.petName}
              initialPetType={data.petType}
              initialPetXp={data.petXp}
              initialVisualState={data.petVisualState}
              currentStreak={data.currentStreak}
              longestStreak={data.longestStreak}
              sparksBalance={data.sparksBalance}
            />
          </BentoCard>

          {/* Row 2 Card 1: Daily Encouragement Card (4 cols on xl) */}
          <BentoCard className="xl:col-span-4 bg-white">
            <DailyCardWidget
              card={data.dailyClaim?.card ?? null}
              isNewToday={data.dailyClaim?.isNewToday ?? false}
              bonusSparks={data.dailyClaim?.bonusSparks ?? 0}
              bonusPetXp={data.dailyClaim?.bonusPetXp ?? 0}
              currentStreak={data.currentStreak}
            />
          </BentoCard>

          {/* Row 2 Card 2: Quick Safe Space Shortcuts (4 cols on xl) */}
          <BentoCard className="xl:col-span-4 bg-white">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-blue-600 px-3 py-1 font-mono text-[11px] font-black text-white">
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
                      className={`flex flex-col justify-between rounded-2xl border-2 border-stage-950/75 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] ${item.bg}`}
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

          {/* Row 2 Card 3: Dompet Sparks + Magic UI SparksFeedList (4 cols on xl) */}
          <BentoCard className="md:col-span-2 xl:col-span-4 bg-white">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  KINDNESS SPARKS
                </span>
                <p className="mt-2 font-display text-3xl font-black text-stage-950">
                  {data.sparksBalance}{" "}
                  <span className="text-sm font-bold text-slate-500">
                    Sparks
                  </span>
                </p>
              </div>
              <Link
                href="/cards"
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-stage-950/75 bg-red-500 px-3.5 py-2 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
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

          {/* Row 3: Gentle Schedule Preview (Full width) */}
          <BentoCard className="md:col-span-2 xl:col-span-12 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <CalendarHeart className="h-3.5 w-3.5" />
                PENGINGAT LEMBUT HARI INI
              </span>
              <Link
                href="/calendar"
                className="text-xs font-black text-blue-600 hover:underline"
              >
                Lihat Kalender &amp; Agenda →
              </Link>
            </div>

            <div className="mt-4">
              {data.upcomingReminders.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-stage-950/25 bg-surface-variant p-5">
                  <div>
                    <p className="text-sm font-extrabold text-stage-950">
                      Jadwalmu masih lega hari ini 🌿
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Nggak apa-apa dipakai buat napas dan istirahat sebentar.
                    </p>
                  </div>
                  <Link
                    href="/calendar"
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-sunny px-3.5 py-2 text-xs font-black"
                  >
                    + Tambah Pengingat
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {data.upcomingReminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="rounded-2xl border-2 border-stage-950/75 bg-sky-soft px-4 py-3"
                    >
                      <p className="text-xs font-black text-stage-950">
                        {rem.title}
                      </p>
                      <p className="mt-1 font-mono text-[10px] font-bold text-slate-600">
                        {new Intl.DateTimeFormat("id-ID", {
                          timeZone: "Asia/Jakarta",
                          dateStyle: "medium",
                          timeStyle: "short",
                        }).format(new Date(rem.dueAt))}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </BentoCard>
        </BentoGrid>
      </AnimatedContent>
    </div>
  );
}
