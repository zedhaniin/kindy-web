import Image from "next/image";
import Link from "next/link";
import {
  BookHeart,
  CalendarHeart,
  CloudSun,
  Droplets,
  FileText,
  Sparkles,
} from "lucide-react";
import { MochiMascotWaving } from "@/components/mascot/MochiAssets";
import { InteractiveHoverButton } from "@/components/ui/InteractiveHoverButton";
import { getSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();

  const features = [
    {
      title: "Private Diary & Topik",
      desc: "Ruang aman bebas AI dengan folder topik buatanmu sendiri dan Mode Shred Beban.",
      bg: "bg-pink text-white",
      icon: BookHeart,
    },
    {
      title: "Card Carousel Gacha",
      desc: "Kartu penyemangat acak tiap login harian + putar carousel dan klik untuk flip reveal.",
      bg: "bg-sunny text-stage-950",
      icon: Sparkles,
    },
    {
      title: "Mochi Pet & Streak",
      desc: "Pelihara Mochi Cloud yang ikut tumbuh dari streak harian dan camilan hangatmu.",
      bg: "bg-blue-600 text-white",
      icon: CloudSun,
    },
    {
      title: "Kalender & Reminders",
      desc: "Pengingat harian bernada lembut yang nggak pernah menghakimi kalau terlewat.",
      bg: "bg-mint text-stage-950",
      icon: CalendarHeart,
    },
    {
      title: "Notes & PDF Vault",
      desc: "Catatan cepat warna-warni terhubung langsung dengan folder dokumen PDF & scan.",
      bg: "bg-sky text-stage-950",
      icon: FileText,
    },
    {
      title: "Wellness & Slosh Gauge",
      desc: "Botol minum interaktif Slosh Gauge, pengingat makan, dan workout ringan santai.",
      bg: "bg-peach text-stage-950",
      icon: Droplets,
    },
  ];

  return (
    <div className="min-h-screen w-full px-4 py-8 sm:px-8">
      <header className="mx-auto flex max-w-5xl items-center justify-between rounded-2xl border-2 border-stage-950/75 bg-white px-5 py-3.5 shadow-[4px_4px_0px_rgba(30,32,48,0.14)]">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/kindy-logo.svg"
            alt="Kindy"
            width={38}
            height={38}
            className="rounded-xl border-2 border-stage-950/75"
          />
          <span className="font-display text-2xl font-black tracking-tight">
            kindy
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
                className="rounded-xl border-2 border-stage-950/75 bg-blue-600 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl border-2 border-stage-950/75 bg-red-500 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
              >
                Gabung Gratis
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto mt-10 max-w-5xl">
        <section className="grid grid-cols-1 items-center gap-8 rounded-[2.25rem] border-2 border-stage-950/75 bg-white p-7 sm:p-12 shadow-[5px_6px_0px_rgba(30,32,48,0.14)] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-sunny px-3.5 py-1.5 font-mono text-xs font-black">
              ✨ NO PRESSURE • MOCHI CLOUD COMPANION
            </div>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl font-black leading-[1.08] tracking-tight text-stage-950">
              Teman online yang hangat buat nemenin harimu pelan-pelan.
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg font-medium leading-relaxed text-slate-700">
              Tempat aman buat belajar meluapkan perasaan, merawat Mochi Cloud pet milikmu, dan tetap melangkah maju tanpa tekanan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <InteractiveHoverButton
                href={session ? "/dashboard" : "/register"}
                variant="primary"
              >
                <span>
                  {session ? "Masuk ke Ruang Amanmu" : "Mulai Cerita Sekarang"}
                </span>
              </InteractiveHoverButton>
              {!session && (
                <InteractiveHoverButton href="/login" variant="white">
                  <span>Sudah Punya Akun</span>
                </InteractiveHoverButton>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-stage-950/75 bg-sunny-soft p-6 lg:col-span-5">
            <MochiMascotWaving className="h-52 w-64" />
            <span className="mt-2 rounded-full border-2 border-stage-950/75 bg-white px-3.5 py-1 font-mono text-[11px] font-black text-stage-950">
              Hai! Aku Mochi, teman barumu ☁️
            </span>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border-2 border-stage-950/75 bg-white p-5 shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-transform hover:-translate-y-1"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-stage-950/75 ${item.bg}`}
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
