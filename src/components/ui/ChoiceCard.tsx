import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

/** Grande carte cliquable pour remplacer les listes déroulantes / cases à cocher. */
export function ChoiceCard({
  selected,
  onClick,
  icon,
  title,
  description,
  className,
  tone = "violet",
}: {
  selected?: boolean;
  onClick?: () => void;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
  tone?: "violet" | "orange";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full flex-col items-start rounded-3xl p-5 text-left transition duration-200",
        selected
          ? tone === "orange"
            ? "bg-accent text-white shadow-lift"
            : "bg-brand text-white shadow-lift"
          : "bg-white text-ink shadow-soft hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
    >
      {icon && (
        <span
          className={cn(
            "mb-3 grid size-12 place-items-center rounded-2xl text-2xl transition",
            selected ? "bg-white/15" : "bg-brand-50 group-hover:scale-105",
          )}
        >
          {icon}
        </span>
      )}
      <span className="font-display text-base font-bold">{title}</span>
      {description && <span className={cn("mt-1 text-sm", selected ? "text-white/80" : "text-ink-soft")}>{description}</span>}
      <span
        className={cn(
          "absolute right-4 top-4 grid size-6 place-items-center rounded-full text-xs font-bold transition",
          selected ? "bg-white text-brand" : "bg-surface text-transparent",
        )}
      >
        <Check className="size-4" aria-hidden />
      </span>
    </button>
  );
}
