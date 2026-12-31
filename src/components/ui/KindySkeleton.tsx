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
      {/* Hero Pet Stage Skeleton */}
      <div className="overflow-hidden rounded-[32px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#D7EFFB]/55 pt-5 sm:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Bone className="h-11 w-11 rounded-full" />
            <div className="space-y-1.5">
              <Bone className="h-5 w-44 rounded-full" />
              <Bone className="h-3 w-32 rounded-full" />
            </div>
          </div>
          <div className="flex gap-2">
            <Bone className="h-9 w-24 rounded-full" />
            <Bone className="h-9 w-9 rounded-full" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-end gap-6 px-5 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 pb-6 lg:col-span-6">
            <Bone className="h-20 w-full max-w-lg rounded-[22px]" />
            <Bone className="h-4 w-full max-w-lg rounded-full" />
            <div className="flex gap-2 pt-1">
              <Bone className="h-10 w-36 rounded-full" />
              <Bone className="h-10 w-28 rounded-full" />
            </div>
          </div>
          <div className="flex justify-center pb-5 lg:col-span-6">
            <Bone className="h-44 w-44 rounded-full" />
          </div>
        </div>

        <div className="rounded-t-[50%_46px] border-t-2 border-[#DCE6F0] bg-[#FCFEFF] px-7 py-5 sm:px-8">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Bone key={i} className="h-12 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>

      {/* 4 DocumentFolderCard Skeletons */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-[26px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-4"
          >
            <Bone className="mb-3 h-7 w-14 rounded-xl" />
            <Bone className="h-3 w-20 rounded-full" />
            <Bone className="mt-2 h-7 w-24 rounded-full" />
          </div>
        ))}
      </div>

      {/* 5:7 Daily Quests + Calendar Bento Skeletons */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-5 lg:col-span-5">
          <div className="flex items-center justify-between pb-1">
            <Bone className="h-5 w-40 rounded-full" />
            <Bone className="h-5 w-12 rounded-full" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <Bone key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-5">
            <div className="flex items-center justify-between">
              <Bone className="h-5 w-32 rounded-full" />
              <Bone className="h-7 w-24 rounded-full" />
            </div>
            <div className="mt-4 grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Bone key={i} className="h-16 rounded-2xl" />
              ))}
            </div>
          </div>

          <div className="space-y-2.5 rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-5">
            <Bone className="h-5 w-36 rounded-full" />
            <Bone className="h-10 w-full rounded-full" />
            <Bone className="h-10 w-full rounded-full" />
          </div>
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
        <div className="space-y-4 rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-6 lg:col-span-5">
          <Bone className="h-5 w-40 rounded-full" />
          <Bone className="h-44 w-full rounded-[22px]" />
          <Bone className="h-10 w-full rounded-full" />
        </div>
        <div className="space-y-3 rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-6 lg:col-span-7">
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
