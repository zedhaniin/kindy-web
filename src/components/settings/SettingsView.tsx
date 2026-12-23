"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  Shield,
  Sun,
  Trash2,
  Unlink,
  X,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { ThemePreference } from "@/db/schema";
import { cn } from "@/lib/utils";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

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
  initialGcal,
  initialPush,
  gcalCallbackStatus,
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
  initialGcal: {
    configured: boolean;
    connected: boolean;
    googleEmail: string | null;
    syncEnabled: boolean;
  };
  initialPush: {
    configured: boolean;
    publicKey: string | null;
    subscriptionCount: number;
  };
  gcalCallbackStatus: string | null;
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
  const [notice, setNotice] = useState<string | null>(() => {
    if (gcalCallbackStatus === "connected") {
      return "Google Calendar berhasil terhubung!";
    }
    if (gcalCallbackStatus === "cancelled") {
      return "Koneksi Google Calendar dibatalkan.";
    }
    return null;
  });
  const [error, setError] = useState<string | null>(() => {
    if (gcalCallbackStatus === "not_configured") {
      return "Google Calendar OAuth belum dikonfigurasi di server (.env.local).";
    }
    if (
      gcalCallbackStatus &&
      !["connected", "cancelled"].includes(gcalCallbackStatus)
    ) {
      return "Gagal menghubungkan Google Calendar. Coba ulang sebentar lagi ya.";
    }
    return null;
  });

  // Google Calendar state
  const [gcalConnected, setGcalConnected] = useState(initialGcal.connected);
  const [gcalEmail, setGcalEmail] = useState(initialGcal.googleEmail);
  const [gcalSyncEnabled, setGcalSyncEnabled] = useState(
    initialGcal.syncEnabled
  );
  const [gcalLoading, setGcalLoading] = useState(false);

  // Web Push & PWA state
  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubCount, setPushSubCount] = useState(
    initialPush.subscriptionCount
  );
  const [pushBusy, setPushBusy] = useState(false);

  // Export & Delete Account state
  const [exporting, setExporting] = useState(false);
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const supported =
        typeof window !== "undefined" &&
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      setPushSupported(supported);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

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
            Butuh istirahat sejenak? Kamu bisa keluar kapan saja.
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

      {/* Google Calendar & Web Push Integrations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="bento-card space-y-4 rounded-3xl p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[var(--brand-primary)]" />
              <h2 className="text-base font-bold text-text-primary">
                Google Calendar Sync
              </h2>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                gcalConnected
                  ? "bg-[var(--mood-happy-bg)] text-[var(--mood-happy-fg)]"
                  : "bg-bg-base text-text-secondary"
              )}
            >
              {gcalConnected ? "Terhubung" : "Belum Terhubung"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-text-secondary">
            Acara baru yang kamu buat atau ubah di Kalender Kindy bisa otomatis disinkronkan ke Google Calendar milikmu.
          </p>

          {!initialGcal.configured ? (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs text-text-secondary">
              OAuth Google belum diisi di <code className="font-mono">.env.local</code> (<code className="font-mono">GOOGLE_CLIENT_ID</code> &amp; <code className="font-mono">GOOGLE_CLIENT_SECRET</code>). Fitur ini langsung aktif begitu kredensial diisi.
            </div>
          ) : gcalConnected ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-2.5 text-xs">
                <span className="text-text-secondary">Akun Google: </span>
                <span className="font-semibold text-text-primary">
                  {gcalEmail ?? "-"}
                </span>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs">
                <span className="font-medium text-text-primary">
                  Auto-sync acara ke Google Calendar
                </span>
                <input
                  type="checkbox"
                  checked={gcalSyncEnabled}
                  disabled={gcalLoading}
                  onChange={async (e) => {
                    const next = e.target.checked;
                    setGcalLoading(true);
                    setError(null);
                    try {
                      const res = await fetch("/api/gcal", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ syncEnabled: next }),
                      });
                      if (res.ok) {
                        setGcalSyncEnabled(next);
                        setNotice(
                          next
                            ? "Auto-sync Google Calendar diaktifkan."
                            : "Auto-sync Google Calendar dijeda."
                        );
                      } else {
                        setError("Gagal memperbarui status sync.");
                      }
                    } catch {
                      setError("Gagal terhubung ke server.");
                    } finally {
                      setGcalLoading(false);
                    }
                  }}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <a
                  href="/api/gcal/connect"
                  className="bento-interactive inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-text-primary"
                >
                  <Calendar className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                  <span>Ganti Akun Google</span>
                </a>
                <button
                  type="button"
                  disabled={gcalLoading}
                  onClick={async () => {
                    setGcalLoading(true);
                    setError(null);
                    try {
                      const res = await fetch("/api/gcal", { method: "DELETE" });
                      if (res.ok) {
                        setGcalConnected(false);
                        setGcalEmail(null);
                        setGcalSyncEnabled(false);
                        setNotice("Koneksi Google Calendar diputuskan.");
                      } else {
                        setError("Gagal memutuskan koneksi.");
                      }
                    } catch {
                      setError("Gagal terhubung ke server.");
                    } finally {
                      setGcalLoading(false);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--border-ui)] px-3.5 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
                >
                  <Unlink className="h-3.5 w-3.5" />
                  <span>Putuskan</span>
                </button>
              </div>
            </div>
          ) : (
            <a
              href="/api/gcal/connect"
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Hubungkan Google Calendar</span>
            </a>
          )}
        </div>

        {/* PWA & Web Push Card */}
        <div className="bento-card space-y-4 rounded-3xl p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--brand-primary)]" />
              <h2 className="text-base font-bold text-text-primary">
                Notifikasi Push &amp; PWA
              </h2>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                pushSubCount > 0
                  ? "bg-[var(--mood-happy-bg)] text-[var(--mood-happy-fg)]"
                  : "bg-bg-base text-text-secondary"
              )}
            >
              {pushSubCount > 0 ? `${pushSubCount} Perangkat Aktif` : "Nonaktif"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-text-secondary">
            Dapatkan pengingat lembut untuk jadwal minum, makan, atau acara kalender lewat browser atau aplikasi PWA Kindy.
          </p>

          {!initialPush.configured || !initialPush.publicKey ? (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs text-text-secondary">
              VAPID key belum diisi di <code className="font-mono">.env.local</code> (<code className="font-mono">NEXT_PUBLIC_VAPID_PUBLIC_KEY</code> &amp; <code className="font-mono">VAPID_PRIVATE_KEY</code>). Pengingat dalam aplikasi tetap berjalan normal di lonceng notifikasi.
            </div>
          ) : !pushSupported ? (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base px-4 py-3 text-xs text-text-secondary">
              Browser ini belum mendukung Push Notification atau sedang berjalan di mode non-HTTPS selain localhost.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pushBusy}
                onClick={async () => {
                  setPushBusy(true);
                  setError(null);
                  setNotice(null);
                  try {
                    const perm = await Notification.requestPermission();
                    if (perm !== "granted") {
                      setError("Izin notifikasi belum diberikan di browser.");
                      return;
                    }
                    const reg = await navigator.serviceWorker.register("/sw.js");
                    await navigator.serviceWorker.ready;
                    let sub = await reg.pushManager.getSubscription();
                    if (!sub && initialPush.publicKey) {
                      sub = await reg.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: urlBase64ToUint8Array(
                          initialPush.publicKey
                        ),
                      });
                    }
                    if (!sub) {
                      setError("Gagal membuat langganan push.");
                      return;
                    }
                    const subJson = sub.toJSON();
                    const res = await fetch("/api/push/subscribe", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        endpoint: sub.endpoint,
                        keys: {
                          p256dh: subJson.keys?.p256dh ?? "",
                          auth: subJson.keys?.auth ?? "",
                        },
                      }),
                    });
                    if (res.ok) {
                      setPushSubCount((c) => Math.max(1, c));
                      setNotice("Notifikasi push lembut berhasil diaktifkan!");
                    } else {
                      setError("Gagal mendaftarkan perangkat untuk push.");
                    }
                  } catch {
                    setError("Gagal mengaktifkan notifikasi push.");
                  } finally {
                    setPushBusy(false);
                  }
                }}
                className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-text-primary disabled:opacity-60"
              >
                {pushBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bell className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                )}
                <span>
                  {pushSubCount > 0
                    ? "Perbarui Langganan Perangkat"
                    : "Aktifkan Notifikasi Push"}
                </span>
              </button>

              {pushSubCount > 0 && (
                <button
                  type="button"
                  disabled={pushBusy}
                  onClick={async () => {
                    setPushBusy(true);
                    setError(null);
                    try {
                      const reg = await navigator.serviceWorker.getRegistration();
                      const sub = await reg?.pushManager.getSubscription();
                      const endpoint = sub?.endpoint;
                      if (sub) {
                        await sub.unsubscribe();
                      }
                      await fetch("/api/push/subscribe", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(endpoint ? { endpoint } : {}),
                      });
                      setPushSubCount(0);
                      setNotice("Notifikasi push dinonaktifkan.");
                    } catch {
                      setError("Gagal menonaktifkan push.");
                    } finally {
                      setPushBusy(false);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--border-ui)] px-3.5 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
                >
                  <span>Matikan Push</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Data Export & Permanent Account Deletion */}
      <div className="bento-card space-y-4 rounded-3xl p-6">
        <h2 className="text-base font-bold text-text-primary">
          Kepemilikan Data &amp; Akun
        </h2>
        <p className="text-xs leading-relaxed text-text-secondary">
          Semua catatan, mood check-in, tugas, jadwal, dan transaksi milikmu sepenuhnya. Kamu bisa mengunduh salinan lengkap data JSON kapan saja, atau menghapus akun secara permanen.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={exporting}
            onClick={async () => {
              setExporting(true);
              setError(null);
              try {
                const res = await fetch("/api/account/export");
                if (!res.ok) {
                  setError("Gagal menyiapkan file ekspor.");
                  return;
                }
                const blob = await res.blob();
                const cd = res.headers.get("Content-Disposition") ?? "";
                const match = cd.match(/filename="([^"]+)"/);
                const filename = match?.[1] ?? "kindy-export.json";
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                setNotice("Data JSON berhasil diunduh.");
              } catch {
                setError("Gagal mengunduh file ekspor.");
              } finally {
                setExporting(false);
              }
            }}
            className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-text-primary disabled:opacity-60"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
            )}
            <span>{exporting ? "Menyiapkan..." : "Unduh Data Saya (JSON)"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setDeletePassword("");
              setDeleteStep(1);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--semantic-expense)] px-4 py-2.5 text-xs font-semibold text-[var(--mood-angry-fg)] hover:bg-[var(--mood-angry-bg)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus Akun Permanen</span>
          </button>
        </div>
      </div>

      {/* 2-Step Account Deletion Modal */}
      {deleteStep > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 p-4 backdrop-blur-xs"
        >
          <div className="bento-card w-full max-w-md space-y-4 rounded-3xl bg-bg-surface p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="delete-account-title"
                  className="text-base font-bold text-text-primary"
                >
                  {deleteStep === 1
                    ? "Yakin mau berpamitan selamanya?"
                    : "Konfirmasi Akhir Penghapusan Akun"}
                </h3>
                <p className="mt-1 text-xs text-text-secondary">
                  {deleteStep === 1
                    ? "Langkah ini akan menghapus akun, catatan, mood, wallet, dan jadwalmu secara permanen dan tidak bisa dikembalikan."
                    : 'Ketik tepat "HAPUS AKUN" di bawah ini untuk melanjutkan.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setDeleteStep(0)}
                className="cursor-pointer rounded-xl p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deleteStep === 1 ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3 text-xs text-text-secondary">
                  Tips lembut: Kalau hanya butuh jeda, kamu cukup keluar saja atau unduh JSON datamu dulu sebelum menghapus.
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteStep(0)}
                    className="bento-interactive cursor-pointer rounded-2xl px-4 py-2 text-xs font-semibold text-text-primary"
                  >
                    Batal, Tetap di Sini
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteStep(2)}
                    className="cursor-pointer rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-2 text-xs font-semibold text-[var(--mood-angry-fg)]"
                  >
                    Lanjut ke Konfirmasi Akhir
                  </button>
                </div>
              </div>
            ) : (
              <form
                className="space-y-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setDeletingAccount(true);
                  setError(null);
                  try {
                    const res = await fetch("/api/account/delete", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        confirmationText: deleteConfirmText,
                        ...(hasCredentials ? { password: deletePassword } : {}),
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok) {
                      setError(data.message || "Gagal menghapus akun.");
                      return;
                    }
                    router.replace("/login");
                    router.refresh();
                  } catch {
                    setError("Gagal terhubung ke server.");
                  } finally {
                    setDeletingAccount(false);
                  }
                }}
              >
                <div>
                  <label
                    htmlFor="confirm-delete-phrase"
                    className="mb-1 block text-xs font-semibold text-text-secondary"
                  >
                    Ketik <span className="font-mono text-text-primary">HAPUS AKUN</span>
                  </label>
                  <input
                    id="confirm-delete-phrase"
                    type="text"
                    required
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="HAPUS AKUN"
                    className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 font-mono text-xs text-text-primary"
                  />
                </div>

                {hasCredentials && (
                  <div>
                    <label
                      htmlFor="confirm-delete-pw"
                      className="mb-1 block text-xs font-semibold text-text-secondary"
                    >
                      Password Akun Saat Ini
                    </label>
                    <input
                      id="confirm-delete-pw"
                      type="password"
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Masukkan passwordmu"
                      className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs text-text-primary"
                    />
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDeleteStep(0)}
                    className="bento-interactive cursor-pointer rounded-2xl px-4 py-2 text-xs font-semibold text-text-primary"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={
                      deletingAccount ||
                      deleteConfirmText.trim() !== "HAPUS AKUN"
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--semantic-expense)] bg-[var(--mood-angry-bg)] px-4 py-2 text-xs font-semibold text-[var(--mood-angry-fg)] disabled:opacity-50"
                  >
                    {deletingAccount && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>
                      {deletingAccount ? "Menghapus..." : "Hapus Akun Selamanya"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
