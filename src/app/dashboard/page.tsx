import Link from "next/link";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!user.hasCompletedOnboarding) {
    redirect("/onboarding");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-4 py-12">
      <div className="rounded-[2rem] border-2 border-stage-950 bg-white p-8 shadow-[6px_6px_0px_#090514]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950 bg-sunny px-3 py-1 font-mono text-xs font-black">
            <Sparkles className="h-3.5 w-3.5" />
            {user.sparksBalance} KINDNESS SPARKS
          </span>
          <div className="flex items-center gap-2.5">
            <Link
              href="/onboarding?tour=1"
              className="rounded-2xl border-2 border-stage-950 bg-sky px-4 py-2.5 text-xs font-black text-stage-950 transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514]"
            >
              Putar Ulang Tur
            </Link>
            <LogoutButton />
          </div>
        </div>

        <h1 className="mt-6 font-display text-3xl sm:text-4xl font-black text-stage-950">
          Hai, {user.name}! 👋
        </h1>
        <p className="mt-3 text-base font-medium text-slate-700">
          Akun privatmu sudah aktif dan terverifikasi ({user.email}). Di <strong>Step 3</strong> nanti, halaman ini bakal disulap jadi Dashboard Neo-Bento lengkap dengan <strong>Dock</strong>, <strong>Daily Encouragement Card</strong>, dan <strong>BentoGrid</strong>!
        </p>
      </div>
    </main>
  );
}
