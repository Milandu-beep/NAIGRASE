import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconCalendar, IconClock, IconPin, IconTicket } from "@/components/ui/Icons";
import { EventPoster } from "./EventPoster";
import { priceText } from "./PriceTag";
import { categoryLabel, cn, formatDate, formatTime, getEventState } from "@/lib/utils";
import type { PublicEvent } from "@/lib/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

export function EventCard({
  event,
  onDetails,
  onBook,
}: {
  event: PublicEvent;
  onDetails: () => void;
  onBook: () => void;
}) {
  const state = getEventState(event);
  const canBook = event.requires_reservation && event.reservation_open;
  const price = priceText(event);
  const tiers = event.ticket_types.filter((t) => t.style !== "standard");

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <button onClick={onDetails} className="relative aspect-[4/5] overflow-hidden" aria-label={`Voir l'affiche de ${event.title}`}>
        <EventPoster src={event.poster_url} title={event.title} className="transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-soft">
          <CategoryIcon category={event.category} /> {categoryLabel(event.category)}
        </span>
        <span className="absolute right-3 top-3">
          <Badge tone={state.tone} className="bg-white shadow-soft">
            {state.label}
          </Badge>
        </span>
        <span
          className={cn(
            "absolute bottom-3 left-3 rounded-full px-3.5 py-1.5 font-display text-sm font-bold shadow-soft",
            event.is_paid && event.requires_reservation ? "bg-accent text-white" : "bg-brand text-white",
          )}
        >
          {price}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold leading-snug text-ink">{event.title}</h3>
        <ul className="mt-3 space-y-2 text-sm text-ink-soft">
          <li className="flex items-center gap-2">
            <IconCalendar className="size-4 shrink-0 text-brand" />
            <span className="first-letter:uppercase">{formatDate(event.starts_at)}</span>
          </li>
          <li className="flex items-center gap-2">
            <IconClock className="size-4 shrink-0 text-brand" /> {formatTime(event.starts_at)}
          </li>
          {event.location && (
            <li className="flex items-center gap-2">
              <IconPin className="size-4 shrink-0 text-brand" /> {event.location}
            </li>
          )}
        </ul>
        {event.description && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-ink-soft">{event.description}</p>}
        {event.requires_reservation && tiers.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {event.ticket_types.map((t) => (
              <span
                key={t.id}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
                  t.style === "standard" && "bg-brand-50 text-brand",
                  t.style === "vip" && "bg-brand text-white",
                  t.style === "vvip" && "bg-accent text-white",
                )}
              >
                {t.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5">
          {canBook ? (
            <Button variant="accent" className="w-full" onClick={onBook}>
              <IconTicket /> Réserver ma place
            </Button>
          ) : (
            <Button variant="outline" className="w-full" onClick={onDetails}>
              Voir les détails
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
