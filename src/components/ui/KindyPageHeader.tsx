import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface KindyPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

/** Unified v4.0 workspace header matching Landing Page typography rhythm (Caveat eyebrow + Titan One display + pill actions). */
export function KindyPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: KindyPageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        <p className="font-[family-name:var(--font-hand)] text-xl font-bold leading-none text-[#006BA0] sm:text-2xl">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-fredoka)] text-2xl font-bold leading-[1.1] tracking-tight text-[#0F2033] sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-xs font-medium text-[#3C5269] sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          {actions}
        </div>
      )}
    </header>
  );
}
