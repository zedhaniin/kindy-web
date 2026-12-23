import Link from "next/link";
import { Mascot } from "@/components/mascot/Mascot";

export function PhaseStubCard({
  phaseLabel,
  title,
  description,
}: {
  phaseLabel: string;
  title: string;
  description: string;
}) {
  return (
    <div className="bento-card mx-auto flex max-w-xl flex-col items-center rounded-[28px] p-8 text-center">
      <Mascot pose="comfort" size={148} float />
      <span className="mt-4 rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3 py-1 font-mono text-[11px] font-semibold text-text-primary">
        {phaseLabel}
      </span>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-text-primary">
        {title}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
        {description}
      </p>
      <p className="mt-3 text-xs font-semibold text-[var(--brand-primary)]">
        Segera hadir di tahap berikutnya
      </p>
      <Link
        href="/home"
        className="bento-interactive mt-6 rounded-2xl px-5 py-2.5 text-xs font-semibold text-text-primary"
      >
        Kembali ke Home
      </Link>
    </div>
  );
}
