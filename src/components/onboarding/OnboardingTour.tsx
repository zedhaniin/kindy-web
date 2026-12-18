"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookHeart, CalendarHeart, FolderHeart, Sparkles } from "lucide-react";
import { Stepper, type StepperItem } from "@/components/reactbits/Stepper";

export function OnboardingTour({ userName }: { userName: string }) {
  const router = useRouter();
  const [completing, setCompleting] = useState(false);

  async function handleFinish() {
    setCompleting(true);
    try {
      await fetch("/api/auth/onboarding", { method: "POST" });
      router.push("/dashboard");
      router.refresh();
    } catch {
      setCompleting(false);
    }
  }

  const steps: StepperItem[] = [
    {
      id: "welcome",
      label: "Kenalan",
      content: (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 font-mono text-xs font-black">
            STEP 1 • SELAMAT DATANG
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Hai {userName}! Kenalin, ini Kindy 💛
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Kindy hadir sebagai teman online yang ceria dan bebas tekanan. Nggak ada target produktivitas yang bikin stres—di sini kamu boleh cerita apa adanya, istirahat, dan jalan pelan-pelan.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl border-2 border-stage-950/75 bg-mint p-3.5 text-xs font-extrabold">
              100% Privat & Aman per Akun
            </div>
            <div className="rounded-2xl border-2 border-stage-950/75 bg-pink p-3.5 text-xs font-extrabold text-white">
              Tanpa Menghakimi & No Pressure
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "diary",
      label: "Private Diary",
      content: (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-pink px-3 py-1 font-mono text-xs font-black text-white">
            <BookHeart className="h-3.5 w-3.5" />
            STEP 2 • PRIVATE DIARY & IDEA DUMP
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Luapkan Isi Hati Tanpa Takut
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Susah cerita ke orang lain karena trust issue? Tulis dulu semuanya di Private Diary atau Idea Dump. Cuma kamu yang bisa membacanya—bahkan bisa kamu arsipkan atau hancurkan secara visual lewat Shredder saat bebanmu sudah terasa lega.
          </p>
        </div>
      ),
    },
    {
      id: "cards",
      label: "Daily Cards & Gacha",
      content: (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-blue-600 px-3 py-1 font-mono text-xs font-black text-white">
            <Sparkles className="h-3.5 w-3.5" />
            STEP 3 • DAILY CARDS & GACHA
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Kartu Penyemangat & Kindness Sparks
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Setiap hari kamu langsung disambut 1 kartu penyemangat acak gratis! Menulis diary, menyelesaikan reminder, atau belajar flashcard juga bakal ngasih poin Sparks buat main Gacha dan mengoleksi kartu langka.
          </p>
        </div>
      ),
    },
    {
      id: "companion",
      label: "Companion",
      content: (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-sky px-3 py-1 font-mono text-xs font-black">
            <CalendarHeart className="h-3.5 w-3.5" />
            <FolderHeart className="h-3.5 w-3.5" />
            STEP 4 • TEMAN SEHARI-HARI
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Semua Urusan Harian Dalam Satu Ruang
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Dari Kalender &amp; Gentle Reminders, Notes + Folder PDF &amp; Scan, merawat Mochi Pet lewat streak harian, sampai Wellness Tracker (hidrasi, makan, dan gerak ringan)—semuanya tersusun rapi di dock navigasi bawah.
          </p>
          <div className="rounded-2xl border-2 border-stage-950/75 bg-sunny p-4 text-xs font-black text-stage-950">
            ✨ Hadiah Selamat Datang: +15 Kindness Sparks menunggumu setelah selesai tur ini!
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Image
          src="/images/kindy-logo.svg"
          alt="Kindy"
          width={42}
          height={42}
          className="rounded-2xl border-2 border-stage-950/75 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
        />
        <span className="font-display text-2xl font-black tracking-tight">
          Tur Singkat Kindy
        </span>
      </div>

      <Stepper
        steps={steps}
        onComplete={handleFinish}
        completing={completing}
        completeLabel="Klaim +15 Sparks & Masuk!"
      />
    </div>
  );
}
