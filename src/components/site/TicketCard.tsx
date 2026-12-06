"use client";

import { LOGO_SRC } from "@/components/ui/Logo";
import { QrCode } from "./QrCode";
import { RESERVATION_STATUS_LABEL, formatDate, formatTime } from "@/lib/utils";
import type { Ticket } from "@/lib/types";

export function ticketElementId(t: Pick<Ticket, "id">) {
  return `ticket-${t.id}`;
}

/** Ticket NAIGRASE : capturé tel quel pour le téléchargement image / PDF. */
export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <div id={ticketElementId(ticket)} className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_SRC} alt="NAIGRASE" className="h-9 w-auto object-contain" />
        <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-600">
          {ticket.ticket_type_name || "Standard"}
        </span>
      </div>

      <div className="mx-4 rounded-2xl bg-brand p-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Événement · Thème</p>
        <p className="mt-1.5 font-display text-xl font-bold leading-snug">{ticket.event_title}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 px-5 py-5 text-sm">
        <div className="col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Nom</dt>
          <dd className="mt-0.5 font-display text-base font-bold text-ink">{ticket.full_name}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Date</dt>
          <dd className="mt-0.5 font-semibold text-ink first-letter:uppercase">{formatDate(ticket.event_starts_at, { weekday: "short" })}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Heure</dt>
          <dd className="mt-0.5 font-semibold text-ink">{formatTime(ticket.event_starts_at)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Lieu</dt>
          <dd className="mt-0.5 font-semibold text-ink">{ticket.event_location || "À confirmer"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Places</dt>
          <dd className="mt-0.5 font-semibold text-ink">{ticket.places}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Statut</dt>
          <dd className="mt-0.5 font-semibold text-ink">{RESERVATION_STATUS_LABEL[ticket.status]}</dd>
        </div>
      </dl>

      <div className="mx-4 mb-4 flex flex-col items-center rounded-2xl bg-brand-50 p-5">
        <div className="rounded-2xl bg-white p-3 shadow-soft">
          <QrCode value={ticket.id} size={168} />
        </div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">N° de ticket</p>
        <p className="font-mono text-xl font-bold tracking-[0.12em] text-brand">{ticket.ticket_number}</p>
      </div>
      <p className="px-5 pb-5 text-center text-xs text-ink-soft">Naître, Grandir et Servir Ensemble</p>
    </div>
  );
}
