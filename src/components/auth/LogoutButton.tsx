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
      className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-[#DA5353] border-b-[4px] border-b-[#B33838] bg-[#FCEAEA] px-4 py-2.5 text-xs font-extrabold text-[#7F1D1D] transition-all hover:brightness-[0.97] active:translate-y-[2px] active:border-b-2"
    >
      <LogOut className="h-4 w-4" />
      <span>Keluar</span>
    </button>
  );
}
