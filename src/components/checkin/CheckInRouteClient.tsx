"use client";

import { useRouter } from "next/navigation";
import { MoodCheckInView } from "@/components/checkin/MoodCheckInView";

export function CheckInRouteClient() {
  const router = useRouter();

  return (
    <div className="mx-auto flex max-w-lg justify-center py-2">
      <MoodCheckInView
        onCompleted={() => {
          router.push("/home");
          router.refresh();
        }}
        onCancel={() => {
          router.push("/home");
        }}
      />
    </div>
  );
}
