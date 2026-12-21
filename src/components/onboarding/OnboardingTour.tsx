"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookHeart, CalendarHeart, FolderHeart, Sparkles } from "lucide-react";
import { updateUserPet } from "@/app/actions/pet";
import { KindyLogo } from "@/components/brand/KindyLogo";
import { PetPickerGrid } from "@/components/pets/PetPickerGrid";
import { Stepper, type StepperItem } from "@/components/reactbits/Stepper";
import { PET_ROSTER, type PetType } from "@/lib/kindy-theme";

export function OnboardingTour({
  userName,
  initialPetType = "axolotl",
}: {
  userName: string;
  initialPetType?: PetType;
}) {
  const router = useRouter();
  const [selectedPet, setSelectedPet] = useState<PetType>(initialPetType);
  const [completing, setCompleting] = useState(false);

  async function handleFinish() {
    setCompleting(true);
    try {
      await updateUserPet(selectedPet);
      await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petType: selectedPet }),
      });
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
      id: "pet",
      label: "Pilih Wujud",
      content: (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 font-mono text-xs font-black">
            STEP 2 • PILIH WUJUD KINDY-MU
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Pilih Sahabat Harianmu:{" "}
            <span className="text-blue-600">
              {PET_ROSTER[selectedPet].name}
            </span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold leading-relaxed text-slate-700">
            Kamu bisa memilih antara <strong>Axolotl</strong>,{" "}
            <strong>Playful Froggy</strong>, atau{" "}
            <strong>Chubby Seal</strong>. Nanti wujud ini muncul di Mood Check-In dan Streak Pet-mu—dan selalu bisa diganti kapan saja di Dashboard!
          </p>
          <PetPickerGrid
            selectedPet={selectedPet}
            onSelectPet={setSelectedPet}
            compact
          />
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
            STEP 3 • PRIVATE DIARY & NOTES
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Luapkan Isi Hati Tanpa Takut
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Susah cerita ke orang lain karena trust issue? Tulis dulu semuanya di Private Diary (bebas AI, dengan folder topik) atau Notes. Kamu bahkan bisa menghancurkan bebanmu secara visual lewat Shredder saat sudah terasa lega.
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
            <Sparkles className="h-3.5 w-3.5" />
            <CalendarHeart className="h-3.5 w-3.5" />
            <FolderHeart className="h-3.5 w-3.5" />
            STEP 4 • TEMAN SEHARI-HARI
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-stage-950">
            Semua Urusan Harian Dalam Satu Ruang
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-700">
            Dari Kartu Penyemangat &amp; Card Carousel Gacha, Kalender &amp; Gentle Reminders, Notes + Folder PDF &amp; Scan, merawat Streak Pet pilihanmu, sampai Wellness Tracker—semuanya tersusun rapi di dock navigasi bawah.
          </p>
          <div className="rounded-2xl border-2 border-stage-950/75 bg-sunny p-4 text-xs font-black text-stage-950">
            ✨ Hadiah Selamat Datang: +15 Kindness Sparks &amp; {PET_ROSTER[selectedPet].name} menunggumu!
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <KindyLogo size="md" />
        <span className="rounded-xl border-2 border-stage-950/75 bg-white px-3 py-1 font-mono text-xs font-black">
          Tur Singkat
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
