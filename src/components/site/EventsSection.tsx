"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EventCard } from "./EventCard";
import { EventDetailsModal } from "./EventDetailsModal";
import { ReservationModal } from "./ReservationModal";
import type { PublicEvent } from "@/lib/types";

export function EventsSection({ events }: { events: PublicEvent[] }) {
  const [details, setDetails] = useState<PublicEvent | null>(null);
  const [booking, setBooking] = useState<PublicEvent | null>(null);

  return (
    <section id="nouveautes" className="bg-surface px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Nouveautés"
          title="Nos prochains rendez-vous"
          description="Conférences, ateliers, moments de prière, concerts… Rejoins-nous ! Pour les activités sur réservation, choisis ton billet et reçois-le directement sur ton téléphone."
        />

        {events.length === 0 ? (
          <div className="mx-auto mt-12 max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
            <p className="font-display text-lg font-semibold text-ink">Aucune nouveauté pour le moment</p>
            <p className="mt-2 text-ink-soft">Reviens bientôt, de belles choses se préparent.</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <EventCard key={e.id} event={e} onDetails={() => setDetails(e)} onBook={() => setBooking(e)} />
            ))}
          </div>
        )}
      </div>

      <EventDetailsModal
        event={details}
        onClose={() => setDetails(null)}
        onBook={(e) => {
          setDetails(null);
          setBooking(e);
        }}
      />
      <ReservationModal event={booking} onClose={() => setBooking(null)} />
    </section>
  );
}
