"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { EventPoster } from "@/components/site/EventPoster";
import { EditableSection, ReadRow } from "./EditableSection";
import { ConfirmButton } from "./ConfirmButton";
import { CategoryPicker, InfoEditor, ParticipationPicker, PosterEditor, PricingEditor } from "./EventEditors";
import { draftFromEvent, inputFromDraft, type EventDraft } from "./event-draft";
import { deleteEvent, saveEvent, setEventStatus, setReservationsClosed } from "@/lib/actions/admin";
import { categoryLabel, cn, formatDateTime, formatPrice, formatShortDateTime, isPast } from "@/lib/utils";
import type { AdminEventDetail } from "@/lib/admin-data";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { ArrowLeft, CreditCard, DoorOpen, FileText, Image as ImageIcon, Ticket } from "lucide-react";

export function EventEditor({ event, names }: { event: AdminEventDetail; names: Record<string, string> }) {
  const router = useRouter();
  const saved = draftFromEvent(event);
  const [draft, setDraft] = useState<EventDraft>(saved);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const patch = (p: Partial<EventDraft>) => setDraft((d) => ({ ...d, ...p }));
  const reset = () => setDraft(draftFromEvent(event));
  const past = isPast(event.starts_at);

  /** Enregistre la fiche : on part de la version enregistrée + les changements de la section. */
  const saveSection = (fields: (keyof EventDraft)[]) => async () => {
    const merged: EventDraft = { ...saved };
    for (const f of fields) (merged as unknown as Record<string, unknown>)[f] = draft[f];
    const res = await saveEvent(inputFromDraft(merged));
    if (res.ok) router.refresh();
    return res;
  };

  const quick = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      setError(undefined);
      const res = await fn();
      if (!res.ok) setError(res.error);
      router.refresh();
    });

  const iso = event.starts_at;
  const reservationState = !event.requires_reservation
    ? null
    : past
      ? "Fermées automatiquement (date passée)"
      : event.reservations_closed
        ? "Fermées manuellement"
        : "Ouvertes";

  return (
    <div className="space-y-5 pb-10">
      {/* En-tête vivant */}
      <div className="relative overflow-hidden rounded-[2rem] bg-brand p-6 text-white shadow-lift sm:p-8">
        <span aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-white/10" />
        <span aria-hidden className="absolute -bottom-24 right-24 size-56 rounded-full bg-accent/25" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-2xl bg-white shadow-soft">
            <EventPoster src={event.poster_url} title="" className="text-xs" />
          </div>
          <div className="min-w-0 flex-1">
            <Link href="/admin/evenements" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden /> Toutes les nouveautés
            </Link>
            <p className="mt-2 text-sm font-bold text-accent">
              <CategoryIcon category={event.category} /> {categoryLabel(event.category)}
            </p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{event.title}</h1>
            <p className="mt-1 text-sm text-white/80 first-letter:uppercase">
              {formatDateTime(iso)} · {event.location || "Lieu à définir"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={cn("rounded-full px-3 py-1 text-xs font-bold", event.status === "published" ? "bg-accent text-white" : "bg-white/15")}>
                {event.status === "published" ? "Publié" : "Brouillon"}
              </span>
              {reservationState && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Réservations : {reservationState}</span>}
              {event.requires_reservation && (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                  {event.reserved_places} réservée(s){event.max_places ? ` / ${event.max_places}` : ""}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={event.status === "published" ? "outline" : "accent"}
            loading={pending}
            onClick={() => quick(() => setEventStatus(event.id, event.status === "published" ? "draft" : "published"))}
          >
            {event.status === "published" ? "Repasser en brouillon" : "Publier sur le site"}
          </Button>
          {event.requires_reservation && !past && (
            <Button
              size="sm"
              variant="outline"
              loading={pending}
              onClick={() => quick(() => setReservationsClosed(event.id, !event.reservations_closed))}
            >
              {event.reservations_closed ? "Rouvrir les réservations" : "Fermer les réservations"}
            </Button>
          )}
          {event.requires_reservation && (
            <LinkButton size="sm" variant="outline" href={`/admin/reservations?event=${event.id}`}>
              Voir les réservations
            </LinkButton>
          )}
          <ConfirmButton
            confirmLabel="Supprimer définitivement ?"
            onConfirm={() =>
              startTransition(async () => {
                const res = await deleteEvent(event.id);
                if (!res.ok) return setError(res.error);
                router.push("/admin/evenements");
                router.refresh();
              })
            }
          >
            Supprimer
          </ConfirmButton>
        </div>
      </div>
      {error && <p className="rounded-2xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-2">
        <EditableSection
          title="Type d'activité"
          icon={<CategoryIcon category={event.category} className="size-5" />}
          onCancel={reset}
          onSave={saveSection(["category"])}
          view={<p className="text-lg font-semibold">{categoryLabel(event.category)}</p>}
          edit={<CategoryPicker value={draft.category} onChange={(category) => patch({ category })} />}
        />

        <EditableSection
          title="Participation"
          icon={event.requires_reservation ? <Ticket className="size-5" /> : <DoorOpen className="size-5" />}
          onCancel={reset}
          onSave={saveSection(["requires_reservation", "is_paid", "tiers", "max_places"])}
          view={
            <p className="text-lg font-semibold">
              {event.requires_reservation ? "Avec réservation (billet QR code)" : "Activité simple, sans réservation"}
            </p>
          }
          edit={<ParticipationPicker draft={draft} patch={patch} />}
        />
      </div>

      <EditableSection
        title="Informations"
        icon={<FileText className="size-5" />}
        onCancel={reset}
        onSave={saveSection(["title", "starts_at", "location", "description"])}
        view={
          <div className="grid gap-2 sm:grid-cols-2">
            <ReadRow label="Thème / titre">{event.title}</ReadRow>
            <ReadRow label="Date et heure">
              <span className="first-letter:uppercase">{formatDateTime(event.starts_at)}</span>
            </ReadRow>
            <ReadRow label="Lieu">{event.location}</ReadRow>
            <div className="sm:col-span-2">
              <ReadRow label="Description">
                <span className="line-clamp-4 whitespace-pre-line">{event.description}</span>
              </ReadRow>
            </div>
          </div>
        }
        edit={<InfoEditor draft={draft} patch={patch} />}
      />

      {event.requires_reservation && (
        <EditableSection
          title="Billets et tarifs"
          icon={<CreditCard className="size-5" />}
          onCancel={reset}
          onSave={saveSection(["is_paid", "tiers", "max_places"])}
          view={
            <div className="space-y-3">
              <p className="font-semibold">
                {event.is_paid ? "Payant" : "Gratuit"} · {event.max_places ? `${event.max_places} places au total` : "Places illimitées"}
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {event.ticket_types.map((t) => (
                  <div key={t.id} className="rounded-2xl bg-surface p-4">
                    <p className="font-display font-bold uppercase">{t.name}</p>
                    <p className="text-sm">{event.is_paid ? formatPrice(Number(t.price), t.currency) : "Gratuit"}</p>
                    <p className="mt-1 text-xs">
                      {t.reserved} réservé(s){t.max_places ? ` / ${t.max_places}` : ""}
                    </p>
                    {t.benefits.length > 0 && <p className="mt-1 text-xs">{t.benefits.join(" · ")}</p>}
                  </div>
                ))}
              </div>
            </div>
          }
          edit={<PricingEditor draft={draft} patch={patch} />}
        />
      )}

      <EditableSection
        title={event.requires_reservation ? "Affiche et billet" : "Affiche"}
        icon={<ImageIcon className="size-5" />}
        onCancel={reset}
        onSave={saveSection(["poster_url", "poster_color", "billet_theme"])}
        view={
          <div className="space-y-3">
            {event.poster_url ? (
              <div className="aspect-[4/5] w-40 overflow-hidden rounded-2xl opacity-80 grayscale-[35%]">
                <EventPoster src={event.poster_url} title={event.title} />
              </div>
            ) : (
              <p className="italic">Aucune affiche</p>
            )}
            {event.requires_reservation && (
              <ReadRow label="Billet">{event.billet_theme === "affiche" ? "Assorti à l'affiche" : "Couleurs NAIGRASE"}</ReadRow>
            )}
          </div>
        }
        edit={<PosterEditor draft={draft} patch={patch} />}
      />

      <p className="text-center text-xs text-ink-soft">
        {event.created_by && <>Créée par {names[event.created_by] ?? "un admin"} le {formatShortDateTime(event.created_at)}</>}
        {event.updated_by && <> · Modifiée par {names[event.updated_by] ?? "un admin"} le {formatShortDateTime(event.updated_at)}</>}
      </p>

      {event.status === "draft" && (
        <p className="text-center text-sm text-ink-soft">
          <Badge tone="gray">Brouillon</Badge> Cette activité n&apos;est pas encore visible sur le site.
        </p>
      )}
    </div>
  );
}
