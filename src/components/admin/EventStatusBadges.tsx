import { Badge } from "@/components/ui/Badge";
import { isPast } from "@/lib/utils";
import type { AdminEvent } from "@/lib/admin-data";

export function EventStatusBadges({ event }: { event: AdminEvent }) {
  const past = isPast(event.starts_at);
  return (
    <div className="flex flex-wrap gap-1.5">
      {event.status === "published" ? <Badge tone="solid">Publié</Badge> : <Badge tone="gray">Brouillon</Badge>}
      {past && <Badge tone="gray">Passé</Badge>}
      {!event.requires_reservation ? (
        <Badge tone="violet">Activité simple</Badge>
      ) : event.is_paid ? (
        <Badge tone="orange">{event.reservation_open ? "Payant · ouvert" : "Payant · fermé"}</Badge>
      ) : event.reservation_open ? (
        <Badge tone="orange">Réservations ouvertes</Badge>
      ) : (
        <Badge tone="gray">
          {event.reservations_closed ? "Fermées manuellement" : past ? "Fermées (date passée)" : "Complet"}
        </Badge>
      )}
    </div>
  );
}
