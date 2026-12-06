import { cn } from "@/lib/utils";

const tones = {
  violet: "bg-brand-50 text-brand",
  orange: "bg-accent-50 text-accent-600",
  gray: "bg-surface text-ink-soft border border-line",
  solid: "bg-brand text-white",
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = "violet",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
