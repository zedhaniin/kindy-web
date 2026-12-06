import Image from "next/image";
import Link from "next/link";
import {
  BookHeart,
  CalendarHeart,
  FolderHeart,
  Layers,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";
import { getSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();

  const features = [
    {
      title: "Private Diary",
      desc: "Ruang aman bebas AI untuk menuangkan isi hati sepenuhnya secara privat.",
      bg: "bg-pink text-white",
      icon: BookHeart,
    },
    {
      title: "Daily Card & Gacha",
      desc: "Kartu penyemangat acak tiap login harian + kumpulin poin buat gacha koleksi.",
      bg: "bg-sunny text-stage-950",
      icon: Sparkles,
    },
    {
      title: "Kalender & Reminders",
      desc: "Pengingat harian bernada lembut yang nggak pernah menghakimi.",
      bg: "bg-mint text-stage-950",
      icon: CalendarHeart,
    },
    {
      title: "Idea Dump & Flashcard",
      desc: "Tangkap ide spontan secepat kilat dan belajar seru pakai flashcard flip.",
      bg: "bg-sky text-stage-950",
      icon: Lightbulb,
    },
    {
      title: "Folder, PDF & Scans",
      desc: "Simpan dokumen PDF dan foto catatanmu dengan rapi dalam folder berwarna.",
      bg: "bg-peach text-stage-950",
      icon: FolderHeart,
    },
    {
      title: "Playful & App-Like",
      desc: "Desain Neo-Brutalist cerah dengan navigasi Dock nyaman di HP maupun laptop.",
      bg: "bg-blue-600 text-white",
      icon: Layers,
    },
  ];

  return (
    <div className="min-h-screen w-full px-4 py-8 sm:px-8">
      <header className="mx-auto flex max-w-5xl items-center justify-between rounded-2xl border-2 border-stage-950 bg-white px-5 py-3.5 shadow-[4px_4px_0px_#090514]">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/kindy-logo.svg"
            alt="Kindy"
            width={38}
            height={38}
            className="rounded-xl border-2 border-stage-950"
          />
          <span className="font-display text-2xl font-black tracking-tight">
            Kindy
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          {session ? (
            <InteractiveHoverButton
              href="/dashboard"
              variant="primary"
              className="px-4 py-2.5 text-xs"
            >
              <span>Buka Dashboard</span>
            </InteractiveHoverButton>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border-2 border-stage-950 bg-blue-600 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl border-2 border-stage-950 bg-red-500 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
              >
                Gabung Gratis
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto mt-10 max-w-5xl">
        <section className="rounded-[2.25rem] border-2 border-stage-950 bg-white p-7 sm:p-12 shadow-[8px_8px_0px_#090514]">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950 bg-sunny px-3.5 py-1.5 font-mono text-xs font-black">
            ✨ NO PRESSURE • CHEERFUL COMPANION
          </div>
          <h1 className="mt-5 max-w-2xl font-display text-4xl sm:text-5xl font-black leading-[1.08] tracking-tight text-stage-950">
            Teman online yang hangat buat nemenin harimu pelan-pelan.
          </h1>
          <p className="mt-4 max-w-xl text-base sm:text-lg font-medium leading-relaxed text-slate-700">
            Tempat aman buat belajar meluapkan perasaan, dapet pengingat kecil setiap hari, dan tetap melangkah maju tanpa tekanan.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <InteractiveHoverButton
              href={session ? "/dashboard" : "/register"}
              variant="primary"
            >
              <span>{session ? "Masuk ke Ruang Amanmu" : "Mulai Cerita Sekarang"}</span>
            </InteractiveHoverButton>
            {!session && (
              <InteractiveHoverButton href="/login" variant="white">
                <span>Sudah Punya Akun</span>
              </InteractiveHoverButton>
            )}
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border-2 border-stage-950 bg-white p-5 shadow-[4px_4px_0px_#090514] transition-transform hover:-translate-y-1"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-stage-950 ${item.bg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-black text-stage-950">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
