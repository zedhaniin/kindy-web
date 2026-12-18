"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Variant = "primary" | "red" | "white" | "dark";

interface InteractiveHoverButtonProps {
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  showArrow?: boolean;
  showDot?: boolean;
}

const VARIANT_CLASSES: Record<
  Variant,
  {
    base: string;
    fill: string;
    hoverText: string;
  }
> = {
  primary: {
    base: "bg-blue-600 text-white border-stage-950/75 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.18)]",
    fill: "bg-white",
    hoverText: "text-stage-950",
  },
  red: {
    base: "bg-red-500 text-white border-stage-950/75 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.18)]",
    fill: "bg-white",
    hoverText: "text-stage-950",
  },
  white: {
    base: "bg-white text-stage-950 border-stage-950/75 hover:shadow-[4px_4px_0px_rgba(37,99,235,0.25)]",
    fill: "bg-stage-950",
    hoverText: "text-white",
  },
  dark: {
    base: "bg-stage-950 text-white border-stage-950/75 hover:shadow-[4px_4px_0px_rgba(37,99,235,0.25)]",
    fill: "bg-blue-600",
    hoverText: "text-white",
  },
};

export function InteractiveHoverButton({
  children,
  href,
  external = false,
  type = "button",
  disabled = false,
  onClick,
  variant = "primary",
  className = "",
  showArrow = true,
  showDot = false,
}: InteractiveHoverButtonProps) {
  const theme = VARIANT_CLASSES[variant];
  const sharedClass = `group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 px-6 py-3.5 text-sm font-extrabold tracking-tight transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-60 ${theme.base} ${className}`;

  const innerContent = (
    <>
      {showDot ? (
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-[110] ${theme.fill}`}
          />
          <span className="inline-flex items-center gap-2 transition-all duration-300 group-hover:translate-x-10 group-hover:opacity-0">
            {children}
          </span>
        </div>
      ) : (
        <>
          <span
            className={`pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-300 group-hover:translate-x-0 ${theme.fill}`}
          />
          <span className="relative z-10 inline-flex items-center gap-2 transition-all duration-300 group-hover:translate-x-10 group-hover:opacity-0">
            {children}
          </span>
        </>
      )}

      <div
        className={`absolute inset-0 z-10 flex -translate-x-8 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${theme.hoverText}`}
      >
        <span className="inline-flex items-center gap-2">{children}</span>
        {showArrow && <ArrowRight className="h-4 w-4 shrink-0" />}
      </div>
    </>
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          className={sharedClass}
        >
          {innerContent}
        </a>
      );
    }
    return (
      <Link href={href} onClick={onClick} className={sharedClass}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={sharedClass}
    >
      {innerContent}
    </button>
  );
}
