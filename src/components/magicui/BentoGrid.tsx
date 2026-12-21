import { cn } from "@/lib/utils";

export function BentoGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12",
        className
      )}
    >
      {children}
    </div>
  );
}

export function BentoCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 sm:p-6 shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_rgba(30,32,48,0.14)]",
        className
      )}
    >
      {children}
    </div>
  );
}
