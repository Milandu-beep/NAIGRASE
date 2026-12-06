"use client";

import { useTransition, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import { EventPoster } from "@/components/site/EventPoster";
import { EventStatusBadges } from "./EventStatusBadges";
import { ConfirmButton } from "./ConfirmButton";
import { deleteEvent, setEventStatus, setReservationsClosed } from "@/lib/actions/admin";
import { formatShortDateTime, isPast } from "@/lib/utils";
import type { AdminEvent } from "@/lib/admin-data";
import type { ActionResult } from "@/lib/types";

export function EventsAdminList({ events }: { events: AdminEvent[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState<string>();

  function act(id: string, fn: () => Promise<ActionResult>) {
    setBusyId(id);
    setError(undefined);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error);
      router.refresh();
      setBusyId(undefined);
    });
  }

  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white p-10 text-center shadow-soft">
        <p className="font-display text-lg font-semibold text-ink">Aucun événement</p>
        <p className="mt-1 text-ink-soft">Crée ton premier événement pour l&apos;afficher sur le site.</p>
        <LinkButton href="/admin/evenements/nouveau" className="mt-5">+ Nouvel événement</LinkButton>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="rounded-2xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-600">{error}</p>}
      {events.map((e) => {
        const busy = pending && busyId === e.id;
        const past = isPast(e.starts_at);
        return (
          <article key={e.id} className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:p-5">
            <div className="aspect-[4/5] w-full shrink-0 overflow-hidden rounded-2xl sm:w-28">
              <EventPoster src={e.poster_url} title={e.title} className="text-sm" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <Link href={`/admin/evenements/${e.id}`} className="font-display text-lg font-bold text-ink hover:text-brand">
                    {e.title}
                  </Link>
                  <p className="text-sm text-ink-soft">
                    {formatShortDateTime(e.starts_at)}
                    {e.location && ` · ${e.location}`}
                  </p>
                </div>
                <EventStatusBadges event={e} />
              </div>
              {e.requires_reservation && (
                <p className="mt-2 text-sm text-ink">
                  <strong>{e.reserved_places}</strong> place(s) réservée(s) · {e.reservations_count} réservation(s)
                  {e.max_places !== null && <> · <strong>{e.remaining_places}</strong> restante(s) sur {e.max_places}</>}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <LinkButton href={`/admin/evenements/${e.id}`} size="sm" variant="primary">Modifier</LinkButton>
                <Button
                  size="sm"
                  variant="outline"
                  loading={busy}
                  onClick={() => act(e.id, () => setEventStatus(e.id, e.status === "published" ? "draft" : "published"))}
                >
                  {e.status === "published" ? "Repasser en brouillon" : "Publier"}
                </Button>
                {e.requires_reservation && !past && (
                  <Button
                    size="sm"
                    variant={e.reservations_closed ? "outline" : "danger"}
                    loading={busy}
                    onClick={() => act(e.id, () => setReservationsClosed(e.id, !e.reservations_closed))}
                  >
                    {e.reservations_closed ? "Rouvrir les réservations" : "Fermer les réservations"}
                  </Button>
                )}
                {e.requires_reservation && (
                  <LinkButton href={`/admin/reservations?event=${e.id}`} size="sm" variant="ghost">
                    Réservations
                  </LinkButton>
                )}
                <ConfirmButton onConfirm={() => act(e.id, () => deleteEvent(e.id))} confirmLabel="Supprimer définitivement ?">
                  Supprimer
                </ConfirmButton>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
