import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconCalendar, IconClock, IconPin, IconTicket } from "@/components/ui/Icons";
import { EventPoster } from "./EventPoster";
import { formatDate, formatTime, getEventState } from "@/lib/utils";
import type { PublicEvent } from "@/lib/types";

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

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <button onClick={onDetails} className="relative aspect-[4/5] overflow-hidden" aria-label={`Voir l'affiche de ${event.title}`}>
        <EventPoster src={event.poster_url} title={event.title} className="transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3">
          <Badge tone={state.tone === "gray" ? "gray" : state.tone} className="bg-white shadow-soft">
            {state.label}
          </Badge>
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
