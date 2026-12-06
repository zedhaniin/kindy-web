"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

interface InteractiveListProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyState?: React.ReactNode;
  className?: string;
}

export function InteractiveList<T>({
  items,
  keyExtractor,
  renderItem,
  emptyState,
  className = "",
}: InteractiveListProps<T>) {
  if (items.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <AnimatePresence initial={false}>
        {items.map((item, index) => (
          <motion.div
            key={keyExtractor(item)}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.96 }}
            transition={{
              duration: 0.24,
              delay: Math.min(index * 0.03, 0.18),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {renderItem(item, index)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
