"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-xs font-black text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-pink hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
    >
      <LogOut className="h-4 w-4" />
      <span>Keluar</span>
    </button>
  );
}
