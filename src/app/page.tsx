import Link from "next/link";
import {
  Calendar,
  Droplets,
  NotebookPen,
  Smile,
  SquareCheck,
  Timer,
  Wallet,
} from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { Mascot } from "@/components/mascot/Mascot";
import { getSession } from "@/lib/auth";

export default async function LandingPage() {
  const session = await getSession();

  const features = [
    {
      title: "Mood Check-In 7 Emosi",
      desc: "Validasi perasaanmu dalam 1–2 tap bersama Kindy tanpa menghakimi atau memberi diagnosis klinis.",
      icon: Smile,
      bgVar: "var(--mood-happy-bg)",
    },
    {
      title: "Task & Calendar Terpadu",
      desc: "Atur tugas, prioritas, jadwal harian, dan sinkron ke kalender tanpa tekanan sosial.",
      icon: Calendar,
      bgVar: "var(--brand-pastel)",
    },
    {
      title: "Focus Timer",
      desc: "Timer fokus tenang yang tetap akurat walau kamu berpindah tab atau minimize browser.",
      icon: Timer,
      bgVar: "var(--mood-energized-bg)",
    },
    {
      title: "Notes & Prompt Ringan",
      desc: "Ruang tulis privat dengan folder kustom, prompt 1 kalimat, dan tombol sembunyikan cuplikan.",
      icon: NotebookPen,
      bgVar: "var(--mood-calm-bg)",
    },
    {
      title: "Wellness & Air Minum",
      desc: "Catat minum air, makan, tidur, dan olahraga pelan-pelan dengan pengingat lembut.",
      icon: Droplets,
      bgVar: "var(--mood-sad-bg)",
    },
    {
      title: "Wallet Pribadi",
      desc: "Pantau pemasukan, pengeluaran, dan kantong tabungan lengkap dengan privacy eye toggle.",
      icon: Wallet,
      bgVar: "var(--accent-butter)",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-bg-base px-4 py-6 text-text-primary sm:px-8 sm:py-8">
      <header className="bento-card mx-auto flex max-w-5xl items-center justify-between rounded-2xl px-5 py-3">
        <Link href="/" className="inline-flex items-center">
          <KindyBrandMark size="sm" />
        </Link>

        <div className="flex items-center gap-2.5">
          {session ? (
            <Link
              href="/home"
              className="rounded-xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              Buka Home
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="bento-interactive rounded-xl px-4 py-2 text-xs font-semibold text-text-primary"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                Daftar Akun
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-5xl space-y-8">
        <section className="bento-card grid grid-cols-1 items-center gap-8 rounded-[28px] p-7 sm:p-11 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3.5 py-1 text-xs font-semibold text-text-primary">
              <SquareCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              100% Privat &amp; Tanpa Tekanan
            </span>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl">
              Satu ruang tenang buat nemenin keseharianmu.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Kenali perasaanmu, atur tugas dan fokus belajar, tulis catatan dengan aman, bangun kebiasaan sehat, serta kelola uang jajanmu tanpa leaderboard atau tekanan sosial.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={session ? "/home" : "/register"}
                className="rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                {session ? "Masuk ke Home" : "Mulai Sekarang"}
              </Link>
              {!session && (
                <Link
                  href="/login"
                  className="bento-interactive rounded-2xl px-6 py-3.5 text-sm font-semibold text-text-primary"
                >
                  Sudah punya akun? Masuk
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-soft)] bg-[var(--brand-pastel)]/55 p-6 lg:col-span-5">
            <Mascot pose="hero" size={210} float priority />
            <span className="mt-2 rounded-full border border-[var(--border-soft)] bg-bg-surface px-4 py-1 text-xs font-medium text-text-primary">
              Hai, aku Kindy! Pelan-pelan bareng yuk.
            </span>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bento-card rounded-3xl p-5">
                <span
                  style={{ backgroundColor: item.bgVar }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-soft)] text-text-primary"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-3.5 text-base font-bold text-text-primary">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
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
