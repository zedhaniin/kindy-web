"use client";

import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SparkFeedItem {
  id: string;
  amount: number;
  description: string;
  createdAt: string;
}

export function SparksFeedList({
  items,
  className = "",
}: {
  items: SparkFeedItem[];
  className?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-slate-50 p-4 text-center text-xs font-bold text-slate-500">
        Belum ada riwayat Sparks. Mulai tulis diary atau klaim kartu pertamamu!
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {items.map((item, idx) => {
        const isPositive = item.amount >= 0;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: idx * 0.06,
              type: "spring",
              stiffness: 300,
              damping: 24,
            }}
            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-stage-950/75",
                  isPositive ? "bg-sunny text-stage-950" : "bg-pink text-white"
                )}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="truncate text-xs font-extrabold text-stage-950">
                {item.description}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-lg border-2 border-stage-950/75 px-2 py-0.5 font-mono text-[11px] font-black",
                isPositive
                  ? "bg-mint text-stage-950"
                  : "bg-red-500 text-white"
              )}
            >
              {isPositive ? `+${item.amount}` : item.amount}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
