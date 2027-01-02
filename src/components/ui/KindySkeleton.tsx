import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("kindy-skeleton rounded-2xl", className)}
    />
  );
}

/**
 * Pure Server-Component skeleton for `/home` matching PetStreakStage + 4 folders + 5:7 Bento.
 * Renders immediately with zero client JS hydration cost.
 */
export function HomeSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat beranda..."
      className="space-y-6"
    >
      {/* Hero Pet Stage + Overlapping Status Strip Skeleton */}
      <div>
        <div className="rounded-[32px] bg-[#D7EFFB]/60 p-5 shadow-[0_3px_0_rgba(15,32,51,0.06)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <Bone className="h-8 w-36 rounded-full" />
            <div className="flex gap-2">
              <Bone className="h-8 w-8 rounded-full" />
              <Bone className="h-8 w-28 rounded-full" />
            </div>
          </div>
          <div className="mt-8 flex justify-center pb-8">
            <Bone className="h-44 w-44 rounded-full" />
          </div>
        </div>

        <div className="relative z-10 mx-3 -mt-7 rounded-3xl bg-[#FCFEFF] px-4 py-3.5 shadow-[0_4px_0_rgba(15,32,51,0.08)] sm:mx-5 sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <div className="flex items-center gap-3">
              <Bone className="h-12 w-12 rounded-full" />
              <div className="space-y-1.5">
                <Bone className="h-3 w-12 rounded-full" />
                <Bone className="h-5 w-20 rounded-full" />
              </div>
            </div>
            <Bone className="h-6 flex-1 rounded-full" />
          </div>
        </div>
      </div>

      {/* 4 Vibrant Overview Card Skeletons */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl bg-[#FCFEFF] p-4 shadow-[0_3px_0_rgba(15,32,51,0.06)] sm:p-5"
          >
            <div className="flex items-center justify-between">
              <Bone className="h-3 w-20 rounded-full" />
              <Bone className="h-10 w-10 rounded-2xl" />
            </div>
            <Bone className="mt-3 h-7 w-24 rounded-full" />
          </div>
        ))}
      </div>

      {/* Weekly Calendar & Unified Grouped List Skeletons */}
      <div className="space-y-5">
        <div className="rounded-3xl bg-[#FCFEFF] p-5 shadow-[0_3px_0_rgba(15,32,51,0.06)]">
          <div className="flex items-center justify-between">
            <Bone className="h-5 w-36 rounded-full" />
            <Bone className="h-8 w-28 rounded-full" />
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Bone key={i} className="h-18 rounded-2xl" />
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-3xl bg-[#FCFEFF] p-5 shadow-[0_3px_0_rgba(15,32,51,0.06)]">
          <Bone className="h-5 w-44 rounded-full" />
          <Bone className="h-12 w-full rounded-2xl" />
          <Bone className="h-12 w-full rounded-2xl" />
          <Bone className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Pure Server-Component skeleton for inner workspace pages (/task, /calendar, /focus, /notes, /wellness, /wallet, /settings).
 */
export function AppWorkspaceSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman..."
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Bone className="h-8 w-44 rounded-full" />
          <Bone className="h-4 w-72 max-w-full rounded-full" />
        </div>
        <Bone className="h-10 w-36 rounded-full" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Bone className="h-9 w-24 rounded-full" />
        <Bone className="h-9 w-28 rounded-full" />
        <Bone className="h-9 w-24 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl bg-[#FCFEFF] p-6 shadow-[0_3px_0_rgba(15,32,51,0.06)] lg:col-span-5">
          <Bone className="h-5 w-40 rounded-full" />
          <Bone className="h-44 w-full rounded-[22px]" />
          <Bone className="h-10 w-full rounded-full" />
        </div>
        <div className="space-y-3 rounded-3xl bg-[#FCFEFF] p-6 shadow-[0_3px_0_rgba(15,32,51,0.06)] lg:col-span-7">
          <Bone className="h-5 w-48 rounded-full" />
          <Bone className="h-16 w-full rounded-2xl" />
          <Bone className="h-16 w-full rounded-2xl" />
          <Bone className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Pure Server-Component skeleton for public/root navigation transitions.
 */
export function RootPageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat Kindy..."
      className="min-h-screen w-full bg-[#F6F9FC] px-4 py-6 sm:px-8"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Floating Nav Bar Skeleton */}
        <div className="mx-auto flex max-w-3xl items-center justify-between rounded-full border-2 border-[#0F2033]/15 bg-[#F8FAFC] px-5 py-3">
          <Bone className="h-7 w-24 rounded-full" />
          <div className="hidden gap-3 sm:flex">
            <Bone className="h-5 w-16 rounded-full" />
            <Bone className="h-5 w-16 rounded-full" />
            <Bone className="h-5 w-16 rounded-full" />
          </div>
          <Bone className="h-9 w-28 rounded-full" />
        </div>

        {/* Hero Block Skeleton */}
        <div className="rounded-[34px] border-2 border-[#0F2033]/15 bg-[#AEE2FA]/45 p-7 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Bone className="h-6 w-36 rounded-full" />
              <Bone className="h-12 w-full max-w-md rounded-2xl" />
              <Bone className="h-12 w-4/5 max-w-sm rounded-2xl" />
              <Bone className="h-5 w-full max-w-md rounded-full" />
              <div className="flex gap-3 pt-2">
                <Bone className="h-11 w-36 rounded-full" />
                <Bone className="h-11 w-32 rounded-full" />
              </div>
            </div>
            <div className="flex justify-center lg:col-span-5">
              <Bone className="h-56 w-52 rounded-[28px]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
