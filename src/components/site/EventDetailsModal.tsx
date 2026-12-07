"use client";

import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconCalendar, IconClock, IconPin, IconTicket, IconUsers } from "@/components/ui/Icons";
import { EventPoster } from "./EventPoster";
import { BilletChoice } from "./BilletChoice";
import { priceText } from "./PriceTag";
import { categoryLabel, formatDate, formatTime, getEventState } from "@/lib/utils";
import type { PublicEvent } from "@/lib/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

export function EventDetailsModal({
  event,
  onClose,
  onBook,
}: {
  event: PublicEvent | null;
  onClose: () => void;
  onBook: (e: PublicEvent) => void;
}) {
  if (!event) return null;
  const state = getEventState(event);
  const canBook = event.requires_reservation && event.reservation_open;

  return (
    <Modal open onClose={onClose} title={event.title}>
      {event.poster_url && (
        <div className="overflow-hidden rounded-2xl bg-surface">
          <EventPoster src={event.poster_url} title={event.title} className="max-h-[60dvh] object-contain" />
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Badge tone="gray">
          <CategoryIcon category={event.category} /> {categoryLabel(event.category)}
        </Badge>
        <Badge tone={state.tone}>{state.label}</Badge>
        <Badge tone="solid">{priceText(event)}</Badge>
      </div>
      <ul className="mt-4 space-y-2.5 text-[15px] text-ink">
        <li className="flex items-center gap-2.5">
          <IconCalendar className="size-5 text-brand" />
          <span className="first-letter:uppercase">{formatDate(event.starts_at)}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <IconClock className="size-5 text-brand" /> {formatTime(event.starts_at)}
        </li>
        {event.location && (
          <li className="flex items-center gap-2.5">
            <IconPin className="size-5 text-brand" /> {event.location}
          </li>
        )}
        {event.requires_reservation && event.remaining_places !== null && (
          <li className="flex items-center gap-2.5">
            <IconUsers className="size-5 text-brand" /> {event.remaining_places} place(s) restante(s)
          </li>
        )}
      </ul>
      {event.description && <p className="mt-5 whitespace-pre-line leading-relaxed text-ink-soft">{event.description}</p>}
      {event.requires_reservation && event.ticket_types.length > 1 && (
        <div className="mt-6 space-y-3">
          <p className="font-display font-bold text-ink">Billets</p>
          {event.ticket_types.map((t) => (
            <BilletChoice key={t.id} type={t} isPaid={event.is_paid} disabled={t.remaining !== null && t.remaining <= 0} />
          ))}
        </div>
      )}
      {!event.requires_reservation && (
        <p className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand">
          Activité libre, sans réservation : viens directement, tu es le bienvenu !
        </p>
      )}
      {canBook && (
        <Button variant="accent" size="lg" className="mt-6 w-full" onClick={() => onBook(event)}>
          <IconTicket /> Réserver ma place
        </Button>
      )}
    </Modal>
  );
}
