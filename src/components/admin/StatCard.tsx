import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "white",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "white" | "violet" | "orange";
}) {
  return (
    <div
      className={cn(
        "rounded-3xl p-5 shadow-soft sm:p-6",
        tone === "violet" && "bg-brand text-white",
        tone === "orange" && "bg-accent text-white",
        tone === "white" && "border border-line bg-white text-ink",
      )}
    >
      <p className={cn("text-sm font-semibold", tone === "white" ? "text-ink-soft" : "text-white/80")}>{label}</p>
      <p className="mt-2 break-words font-display text-3xl font-bold tracking-tight sm:text-4xl">{value}</p>
      {hint && <p className={cn("mt-1 text-xs", tone === "white" ? "text-ink-soft" : "text-white/75")}>{hint}</p>}
    </div>
  );
}
