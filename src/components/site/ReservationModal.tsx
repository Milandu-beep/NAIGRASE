"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input } from "@/components/ui/Field";
import { IconCalendar, IconPin } from "@/components/ui/Icons";
import { BilletCard } from "./BilletCard";
import { BilletActions } from "./BilletActions";
import { BilletChoice } from "./BilletChoice";
import { createReservation } from "@/lib/actions/public";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import type { PublicEvent, Ticket } from "@/lib/types";

export function ReservationModal({ event, onClose }: { event: PublicEvent | null; onClose: () => void }) {
  if (!event) return null;
  // key : réinitialise le parcours à chaque ouverture
  return <ReservationFlow key={event.id} event={event} onClose={onClose} />;
}

function ReservationFlow({ event, onClose }: { event: PublicEvent; onClose: () => void }) {
  const types = event.ticket_types;
  const needsChoice = types.length > 1;
  const firstAvailable = types.find((t) => t.remaining === null || t.remaining > 0);
  const [typeId, setTypeId] = useState<string | undefined>(needsChoice ? undefined : firstAvailable?.id);
  const [step, setStep] = useState<"choice" | "form">(needsChoice ? "choice" : "form");
  const [places, setPlaces] = useState(1);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const selected = types.find((t) => t.id === typeId);
  const maxPlaces = Math.max(1, Math.min(10, event.remaining_places ?? 10, selected?.remaining ?? 10));
  const unit = event.is_paid ? Number(selected?.price ?? 0) : 0;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(undefined);
    startTransition(async () => {
      const res = await createReservation({
        eventId: event.id,
        fullName: String(fd.get("full_name") ?? ""),
        whatsapp: String(fd.get("whatsapp") ?? ""),
        places,
        ticketTypeId: typeId ?? null,
      });
      if (res.ok && res.data) setTicket(res.data);
      else if (!res.ok) setError(res.error);
    });
  }

  if (ticket) {
    return (
      <Modal open onClose={onClose} title="Ton billet est prêt 🎉" className="sm:max-w-md">
        <p className="-mt-2 mb-5 text-sm text-ink-soft">
          {Number(ticket.unit_price) > 0
            ? "Ta réservation est enregistrée. Le paiement sera confirmé par l'équipe NAIGRASE. Garde ce billet : il sera scanné à l'entrée."
            : "Garde ce billet : il sera scanné à l'entrée. Télécharge-le ou envoie-le sur WhatsApp."}
        </p>
        <BilletCard ticket={ticket} />
        <BilletActions ticket={ticket} />
      </Modal>
    );
  }

  const header = (
    <div className="mb-6 rounded-3xl bg-brand-50 p-4">
      <p className="font-display font-bold text-brand">{event.title}</p>
      <p className="mt-1.5 flex items-center gap-2 text-sm text-ink-soft">
        <IconCalendar className="size-4" /> <span className="first-letter:uppercase">{formatDateTime(event.starts_at)}</span>
      </p>
      {event.location && (
        <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
          <IconPin className="size-4" /> {event.location}
        </p>
      )}
    </div>
  );

  if (step === "choice") {
    return (
      <Modal open onClose={onClose} title="Choisis ton billet">
        {header}
        <div className="space-y-3">
          {types.map((t) => (
            <BilletChoice
              key={t.id}
              type={t}
              isPaid={event.is_paid}
              selected={t.id === typeId}
              disabled={t.remaining !== null && t.remaining <= 0}
              onSelect={() => setTypeId(t.id)}
            />
          ))}
        </div>
        <Button variant="accent" size="lg" className="mt-6 w-full" disabled={!typeId} onClick={() => setStep("form")}>
          Continuer
        </Button>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title="Réserver ma place">
      {header}
      {selected && needsChoice && (
        <button
          type="button"
          onClick={() => setStep("choice")}
          className="mb-5 flex w-full items-center justify-between rounded-2xl bg-surface px-4 py-3 text-left text-sm"
        >
          <span>
            Billet <strong className="text-brand">{selected.name}</strong>
            {unit > 0 && <> · {formatPrice(unit, selected.currency)}</>}
          </span>
          <span className="font-semibold text-brand">Changer</span>
        </button>
      )}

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
        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink">Nombre de places</p>
          <div className="flex items-center gap-3">
            <Stepper value={places} min={1} max={maxPlaces} onChange={setPlaces} />
            <span className="text-sm text-ink-soft">max. {maxPlaces}</span>
          </div>
        </div>

        {unit > 0 && selected && (
          <div className="flex items-center justify-between rounded-2xl bg-accent-50 px-4 py-3">
            <span className="text-sm font-semibold text-ink">Total à payer</span>
            <span className="font-display text-xl font-bold text-accent-600">{formatPrice(unit * places, selected.currency)}</span>
          </div>
        )}
        <FormError>{error}</FormError>
        <Button type="submit" variant="accent" size="lg" className="w-full" loading={pending}>
          Générer mon billet
        </Button>
        <p className="text-center text-xs text-ink-soft">
          Ton numéro sert uniquement à t&apos;envoyer ton billet et des infos sur l&apos;activité.
        </p>
      </form>
    </Modal>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  size = "md",
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  size?: "sm" | "md";
}) {
  const btn = cn(
    "grid place-items-center rounded-full bg-brand-50 font-bold text-brand transition hover:bg-brand hover:text-white disabled:opacity-40",
    size === "md" ? "size-11 text-xl" : "size-9 text-lg",
  );
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white p-1 shadow-soft">
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Moins">
        −
      </button>
      <span className={cn("min-w-10 text-center font-display font-bold text-ink", size === "md" ? "text-xl" : "text-base")}>{value}</span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Plus">
        +
      </button>
    </div>
  );
}
