"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Compass,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  Shield,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { ThemePreference } from "@/db/schema";
import { cn } from "@/lib/utils";

const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB (Asia/Jakarta)" },
  { value: "Asia/Makassar", label: "WITA (Asia/Makassar)" },
  { value: "Asia/Jayapura", label: "WIT (Asia/Jayapura)" },
  { value: "UTC", label: "UTC" },
] as const;

async function compressAvatarFile(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 512;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas tidak didukung di browser ini.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const tryEncode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), type, quality);
    });

  let blob = await tryEncode("image/webp", 0.85);
  if (!blob || blob.size > 500 * 1024) {
    blob = await tryEncode("image/jpeg", 0.8);
  }
  if (!blob || blob.size > 500 * 1024) {
    blob = await tryEncode("image/jpeg", 0.65);
  }
  if (!blob) {
    throw new Error("Gagal mengompres gambar.");
  }
  if (blob.size > 500 * 1024) {
    throw new Error("Ukuran gambar setelah kompresi masih di atas 500 KB.");
  }
  return blob;
}

export function SettingsView({
  initialUser,
  linkedProviders,
}: {
  initialUser: {
    fullName: string;
    username: string;
    email: string;
    avatarUrl: string | null;
    timezone: string;
    theme: ThemePreference;
    petNickname: string;
    dailyWaterTarget: number;
    hideNotesPreview: boolean;
    hideWalletAmounts: boolean;
  };
  linkedProviders: Array<"credentials" | "google">;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(initialUser.fullName);
  const [username, setUsername] = useState(initialUser.username);
  const [petNickname, setPetNickname] = useState(initialUser.petNickname);
  const [avatarUrl, setAvatarUrl] = useState(initialUser.avatarUrl);
  const [timezone, setTimezone] = useState(initialUser.timezone);
  const [themePref, setThemePref] = useState<ThemePreference>(initialUser.theme);
  const [dailyWaterTarget, setDailyWaterTarget] = useState(
    initialUser.dailyWaterTarget
  );
  const [hideNotesPreview, setHideNotesPreview] = useState(
    initialUser.hideNotesPreview
  );
  const [hideWalletAmounts, setHideWalletAmounts] = useState(
    initialUser.hideWalletAmounts
  );

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  const hasCredentials = linkedProviders.includes("credentials");

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          username,
          petNickname,
          timezone,
          theme: themePref,
          dailyWaterTarget,
          hideNotesPreview,
          hideWalletAmounts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal menyimpan pengaturan.");
        return;
      }
      setTheme(themePref);
      setNotice("Pengaturan tersimpan dengan aman!");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setError(null);
    setNotice(null);

    try {
      const compressed = await compressAvatarFile(file);
      const signRes = await fetch("/api/cloudinary/sign", { method: "POST" });
      const signData = await signRes.json();
      if (!signRes.ok) {
        setError(signData.message || "Gagal menyiapkan upload avatar.");
        return;
      }

      const form = new FormData();
      form.append("file", compressed, "avatar.webp");
      form.append("api_key", signData.apiKey);
      form.append("timestamp", String(signData.timestamp));
      form.append("folder", signData.folder);
      form.append("signature", signData.signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        { method: "POST", body: form }
      );
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok || !uploadJson.secure_url) {
        setError("Upload foto profil ke penyimpanan gagal.");
        return;
      }

      const saveRes = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: uploadJson.secure_url }),
      });
      if (!saveRes.ok) {
        setError("Gagal menyimpan URL avatar.");
        return;
      }

      setAvatarUrl(uploadJson.secure_url);
      setNotice("Foto profil berhasil diperbarui!");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses foto profil."
      );
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleThemeClick(next: ThemePreference) {
    setThemePref(next);
    setTheme(next);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next }),
    }).catch(() => {});
  }

  async function handleRepeatTour() {
    await fetch("/api/auth/tour", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hasSeenTour: false }),
    });
    router.push("/home");
    router.refresh();
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setChangingPw(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_password",
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengubah password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice(data.message);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setChangingPw(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initialLetter = fullName.trim().charAt(0).toUpperCase() || "K";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Atur profil, tema tampilan, privasi, dan keamanan akun Kindy kamu.
        </p>
      </header>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-4 py-3 text-xs font-semibold text-[var(--mood-calm-fg)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-3 text-xs font-semibold text-[var(--mood-angry-fg)]"
        >
          {error}
        </div>
      )}

      {/* Profile + Avatar */}
      <form
        onSubmit={handleSaveProfile}
        className="bento-card space-y-5 rounded-3xl p-6"
      >
        <div className="flex flex-wrap items-center gap-4">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={fullName}
              width={68}
              height={68}
              className="h-17 w-17 rounded-full border border-[var(--border-ui)] object-cover shadow-[var(--shadow-neu-up)]"
            />
          ) : (
            <div className="flex h-17 w-17 items-center justify-center rounded-full border border-[var(--border-ui)] bg-[var(--brand-pastel)] text-xl font-bold text-text-primary">
              {initialLetter}
            </div>
          )}

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold text-text-primary"
            >
              {uploadingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <span>
                {uploadingAvatar ? "Mengunggah..." : "Ganti Foto Profil"}
              </span>
            </button>
            <p className="mt-1 text-[11px] text-text-secondary">
              Otomatis dikompres maks. 512×512 (≤ 500 KB) sebelum disimpan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="set-fullname"
              className="mb-1 block text-xs font-semibold text-text-secondary"
            >
              Nama Lengkap
            </label>
            <input
              id="set-fullname"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-username"
              className="mb-1 block text-xs font-semibold text-text-secondary"
            >
              Username
            </label>
            <input
              id="set-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 font-mono text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-pet-nick"
              className="mb-1 block text-xs font-semibold text-text-secondary"
            >
              Nama Panggilan Maskot
            </label>
            <input
              id="set-pet-nick"
              type="text"
              required
              maxLength={40}
              value={petNickname}
              onChange={(e) => setPetNickname(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-timezone"
              className="mb-1 block text-xs font-semibold text-text-secondary"
            >
              Zona Waktu Harian
            </label>
            <select
              id="set-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
              {!TIMEZONE_OPTIONS.some((t) => t.value === timezone) && (
                <option value={timezone}>{timezone}</option>
              )}
            </select>
          </div>
        </div>

        {/* Theme Switcher */}
        <div>
          <p className="mb-2 text-xs font-semibold text-text-secondary">
            Tema Tampilan
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: "light", label: "Terang", icon: Sun },
                { id: "dark", label: "Dark Slate", icon: Moon },
                { id: "system", label: "Ikuti Sistem", icon: Monitor },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = themePref === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleThemeClick(item.id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-all",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary"
                      : "border-[var(--border-ui)] bg-bg-surface text-text-secondary hover:text-text-primary"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Privacy Defaults & Water Target */}
        <div className="space-y-3 border-t border-[var(--border-soft)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-text-primary">
                Target Minum Harian (gelas)
              </p>
              <p className="text-[11px] text-text-secondary">
                Default 8 gelas per hari, bebas kamu sesuaikan.
              </p>
            </div>
            <input
              type="number"
              min={1}
              max={20}
              value={dailyWaterTarget}
              onChange={(e) =>
                setDailyWaterTarget(
                  Math.max(1, Math.min(20, Number(e.target.value) || 8))
                )
              }
              className="w-20 rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 text-center font-mono text-sm font-bold tabular-nums text-text-primary"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs">
            <span className="font-medium text-text-primary">
              Sembunyikan cuplikan Notes secara default
            </span>
            <input
              type="checkbox"
              checked={hideNotesPreview}
              onChange={(e) => setHideNotesPreview(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs">
            <span className="font-medium text-text-primary">
              Sembunyikan nominal Wallet secara default
            </span>
            <input
              type="checkbox"
              checked={hideWalletAmounts}
              onChange={(e) => setHideWalletAmounts(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => void handleRepeatTour()}
            className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-text-primary"
          >
            <Compass className="h-4 w-4 text-[var(--brand-primary)]" />
            <span>Ulangi Tur Aplikasi</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] disabled:opacity-55 dark:bg-[#64B8E8] dark:text-[#0F2033]"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
          </button>
        </div>
      </form>

      {/* Security & Linked Providers */}
      <div className="bento-card space-y-5 rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[var(--brand-primary)]" />
          <h2 className="text-base font-bold text-text-primary">
            Keamanan & Akun Tertaut
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[var(--border-soft)] bg-bg-base px-3 py-1 font-medium text-text-secondary">
            Email: {initialUser.email}
          </span>
          {linkedProviders.map((p) => (
            <span
              key={p}
              className="rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3 py-1 font-semibold text-text-primary"
            >
              {p === "google" ? "Terhubung: Google" : "Terhubung: Email & Password"}
            </span>
          ))}
        </div>

        {hasCredentials && (
          <form
            onSubmit={handleChangePassword}
            className="grid grid-cols-1 gap-3 border-t border-[var(--border-soft)] pt-4 sm:grid-cols-3"
          >
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Password saat ini"
              className="rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs text-text-primary"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password baru (min. 8)"
              className="rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs text-text-primary"
            />
            <div className="flex gap-2">
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Konfirmasi"
                className="min-w-0 flex-1 rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs text-text-primary"
              />
              <button
                type="submit"
                disabled={changingPw}
                className="bento-interactive shrink-0 cursor-pointer rounded-2xl px-3.5 py-2 text-xs font-semibold text-text-primary"
              >
                {changingPw ? "..." : "Ubah"}
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-4 text-xs text-text-secondary">
          <span>
            Integrasi Google Calendar OAuth, Ekspor Data JSON &amp; Hapus Akun akan tersedia di Fase 3.
          </span>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-2 text-xs font-semibold text-[var(--mood-angry-fg)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
