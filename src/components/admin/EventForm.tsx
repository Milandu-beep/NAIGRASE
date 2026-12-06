"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Field";
import { Toggle } from "@/components/ui/Toggle";
import { ImageUpload } from "./ImageUpload";
import { saveEvent } from "@/lib/actions/admin";
import { fromInputDateTime, toInputDateTime, TIMEZONE, cn, isPast } from "@/lib/utils";
import type { EventRow, EventStatus } from "@/lib/types";

export function EventForm({ event }: { event?: EventRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  const [title, setTitle] = useState(event?.title ?? "");
  const [location, setLocation] = useState(event?.location ?? "");
  const [startsAt, setStartsAt] = useState(toInputDateTime(event?.starts_at));
  const [description, setDescription] = useState(event?.description ?? "");
  const [poster, setPoster] = useState<string | null>(event?.poster_url ?? null);
  const [maxPlaces, setMaxPlaces] = useState(event?.max_places?.toString() ?? "");
  const [status, setStatus] = useState<EventStatus>(event?.status ?? "draft");
  const [requiresReservation, setRequiresReservation] = useState(event?.requires_reservation ?? false);
  const [closed, setClosed] = useState(event?.reservations_closed ?? false);

  const past = startsAt ? isPast(fromInputDateTime(startsAt)) : false;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    startTransition(async () => {
      const res = await saveEvent({
        id: event?.id,
        title,
        location,
        starts_at: startsAt ? fromInputDateTime(startsAt) : "",
        description,
        poster_url: poster,
        max_places: maxPlaces ? Number(maxPlaces) : null,
        status,
        requires_reservation: requiresReservation,
        reservations_closed: closed,
      });
      if (!res.ok) return setError(res.error);
      router.push("/admin/evenements");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-7">
        <Field label="Thème / Titre" id="title">
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Ex. : Soirée de louange" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Lieu" id="location">
            <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ville, salle…" />
          </Field>
          <Field label="Date et heure" id="starts_at" hint={`(${TIMEZONE.split("/")[1]?.replace("_", " ")})`}>
            <Input id="starts_at" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
          </Field>
        </div>
        <Field label="Description" id="description">
          <Textarea id="description" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Programme, intervenants, infos pratiques…" />
        </Field>
        <Field label="Nombre de places max" id="max_places" hint="(optionnel, vide = illimité)">
          <Input id="max_places" type="number" min={1} inputMode="numeric" value={maxPlaces} onChange={(e) => setMaxPlaces(e.target.value)} placeholder="Illimité" className="sm:max-w-48" />
        </Field>

        <div className="space-y-3">
          <Toggle
            checked={requiresReservation}
            onChange={setRequiresReservation}
            label="Cet événement demande une réservation ?"
            description={requiresReservation ? "Le bouton « Réserver ma place » apparaît sur le site." : "Aucun bouton de réservation sur le site."}
          />
          {requiresReservation && (
            <div className={cn("flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between", closed || past ? "bg-surface" : "bg-accent-50")}>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {past ? "Réservations fermées automatiquement (date passée)" : closed ? "Réservations fermées manuellement" : "Réservations ouvertes"}
                </p>
                <p className="text-sm text-ink-soft">Tu peux couper les réservations à tout moment.</p>
              </div>
              <Button type="button" size="sm" variant={closed ? "primary" : "danger"} onClick={() => setClosed((v) => !v)}>
                {closed ? "Rouvrir les réservations" : "Fermer les réservations"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5">
        <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
          <ImageUpload label="Affiche" folder="posters" value={poster} onChange={setPoster} />
        </div>
        <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
          <p className="mb-3 text-sm font-semibold text-ink">Statut de publication</p>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1">
            {(["draft", "published"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-xl py-2.5 text-sm font-semibold transition",
                  status === s ? "bg-white text-brand shadow-soft" : "text-ink-soft",
                )}
              >
                {s === "draft" ? "Brouillon" : "Publié"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            {status === "published" ? "Visible sur la vitrine." : "Invisible sur la vitrine."}
          </p>
        </div>
        <FormError>{error}</FormError>
        <div className="flex gap-2">
          <LinkButton href="/admin/evenements" variant="outline" className="flex-1">Annuler</LinkButton>
          <Button type="submit" loading={pending} className="flex-1">
            {event ? "Enregistrer" : "Créer"}
          </Button>
        </div>
      </div>
    </form>
  );
}
