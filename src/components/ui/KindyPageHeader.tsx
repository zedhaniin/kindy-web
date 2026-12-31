import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface KindyPageHeaderProps {
  /** Retained optional for caller compatibility; hidden in clean v4.3 headers */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

/** Unified v4.3 workspace header (Fredoka display title + subtitle + single-row pill actions). */
export function KindyPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: KindyPageHeaderProps) {
  void eyebrow;
  return (
    <header
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold leading-[1.1] tracking-tight text-[#0F2033] sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs font-medium text-[#3C5269] sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:justify-end">
          {actions}
        </div>
      )}
    </header>
  );
}
