"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input } from "@/components/ui/Field";
import { IconCalendar, IconPin } from "@/components/ui/Icons";
import { TicketCard } from "./TicketCard";
import { TicketActions } from "./TicketActions";
import { createReservation } from "@/lib/actions/public";
import { formatDateTime } from "@/lib/utils";
import type { PublicEvent, Ticket } from "@/lib/types";

export function ReservationModal({ event, onClose }: { event: PublicEvent | null; onClose: () => void }) {
  if (!event) return null;
  // key : réinitialise le formulaire à chaque ouverture
  return <ReservationFlow key={event.id} event={event} onClose={onClose} />;
}

function ReservationFlow({ event, onClose }: { event: PublicEvent; onClose: () => void }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const maxPlaces = Math.min(10, event.remaining_places ?? 10);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(undefined);
    startTransition(async () => {
      const res = await createReservation({
        eventId: event.id,
        fullName: String(fd.get("full_name") ?? ""),
        whatsapp: String(fd.get("whatsapp") ?? ""),
        places: Number(fd.get("places") ?? 1),
      });
      if (res.ok && res.data) setTicket(res.data);
      else if (!res.ok) setError(res.error);
    });
  }

  if (ticket) {
    return (
      <Modal open onClose={onClose} title="Ta place est réservée 🎉" className="sm:max-w-md">
        <p className="-mt-2 mb-5 text-sm text-ink-soft">
          Garde ce ticket : il sera scanné à l&apos;entrée. Télécharge-le ou envoie-le sur WhatsApp.
        </p>
        <TicketCard ticket={ticket} />
        <TicketActions ticket={ticket} />
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title="Réserver ma place">
      <div className="mb-6 rounded-2xl bg-brand-50 p-4">
        <p className="font-display font-bold text-brand">{event.title}</p>
        <p className="mt-1.5 flex items-center gap-2 text-sm text-ink-soft">
          <IconCalendar className="size-4" /> <span className="first-letter:uppercase">{formatDateTime(event.starts_at)}</span>
        </p>
        {event.location && (
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
            <IconPin className="size-4" /> {event.location}
          </p>
        )}
        {event.remaining_places !== null && (
          <p className="mt-2 text-sm font-semibold text-accent-600">{event.remaining_places} place(s) restante(s)</p>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Nom complet" id="full_name">
          <Input id="full_name" name="full_name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Ex. : Grâce Mabiala" />
        </Field>
        <Field label="Numéro WhatsApp" id="whatsapp" hint="(avec l'indicatif)">
          <Input
            id="whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            required
            pattern="^\+?[0-9 ().\-]{6,30}$"
            autoComplete="tel"
            placeholder="+243 81 234 56 78"
          />
        </Field>
        <Field label="Nombre de places" id="places">
          <Input id="places" name="places" type="number" min={1} max={maxPlaces} defaultValue={1} required inputMode="numeric" />
        </Field>
        <FormError>{error}</FormError>
        <Button type="submit" variant="accent" size="lg" className="w-full" loading={pending}>
          Confirmer ma réservation
        </Button>
        <p className="text-center text-xs text-ink-soft">
          Ton numéro sert uniquement à t&apos;envoyer ton ticket et des infos sur l&apos;événement.
        </p>
      </form>
    </Modal>
  );
}
