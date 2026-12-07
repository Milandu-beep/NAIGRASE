import { cn, formatPrice } from "@/lib/utils";
import type { PublicTicketType } from "@/lib/types";
import { Check, Star } from "lucide-react";

/** Carte de sélection d'une catégorie de billet (aperçu du design Standard / VIP / VVIP). */
export function BilletChoice({
  type,
  isPaid,
  selected,
  disabled,
  onSelect,
}: {
  type: PublicTicketType;
  isPaid: boolean;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  const premium = type.style !== "standard";
  const price = isPaid && Number(type.price) > 0 ? formatPrice(Number(type.price), type.currency) : "Gratuit";
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "relative w-full overflow-hidden rounded-3xl p-5 text-left transition",
        type.style === "standard" && "border border-line bg-white",
        type.style === "vip" && "bg-brand text-white",
        type.style === "vvip" && "bg-[radial-gradient(120%_90%_at_100%_0%,#ff7a00_0%,#6a1b9a_45%,#3c0d5a_100%)] text-white",
        selected ? "ring-4 ring-accent/70 shadow-lift" : "shadow-soft hover:-translate-y-0.5 hover:shadow-lift",
        disabled && "pointer-events-none opacity-45",
      )}
    >
      {premium && <span aria-hidden className="absolute -right-10 -top-10 size-28 rounded-full bg-white/10" />}
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className={cn("font-display text-lg font-extrabold uppercase tracking-wider", !premium && "text-brand")}>
            {type.style === "vvip" && <Star className="mr-1 inline size-3.5 fill-current align-[-0.15em]" aria-hidden />}
            {type.name}
          </p>
          <p className={cn("mt-0.5 font-display text-2xl font-bold", premium ? "text-white" : "text-ink")}>{price}</p>
        </div>
        <span
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-full border-2",
            selected ? "border-accent bg-accent text-white" : premium ? "border-white/50" : "border-line",
          )}
        >
          {selected && <Check className="size-4" aria-hidden />}
        </span>
      </div>
      {type.benefits.length > 0 && (
        <ul className={cn("relative mt-3 space-y-1 text-sm", premium ? "text-white/90" : "text-ink-soft")}>
          {type.benefits.map((b) => (
            <li key={b} className="flex items-center gap-1.5"><Check className="size-3.5 shrink-0" aria-hidden /> {b}</li>
          ))}
        </ul>
      )}
      <p className={cn("relative mt-3 text-xs font-semibold", premium ? "text-white/75" : "text-ink-soft")}>
        {disabled ? "Épuisé" : type.remaining !== null ? `${type.remaining} billet(s) restant(s)` : "Disponible"}
      </p>
    </button>
  );
}
