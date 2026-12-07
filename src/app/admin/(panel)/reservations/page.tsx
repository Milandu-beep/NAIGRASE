import { PageHeader } from "@/components/admin/PageHeader";
import { ReservationsTable } from "@/components/admin/ReservationsTable";
import { EventFilter } from "@/components/admin/EventFilter";
import { buttonClass } from "@/components/ui/Button";
import { IconDownload } from "@/components/ui/Icons";
import { getAdminEvents, getAdminNames, getReservations } from "@/lib/admin-data";

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  const events = await getAdminEvents();
  const eventId = events.some((e) => e.id === event) ? event : undefined;
  const [reservations, names] = await Promise.all([getReservations(eventId), getAdminNames()]);
  const selected = events.find((e) => e.id === eventId);

  return (
    <>
      <PageHeader
        title="Réservations"
        description={selected ? selected.title : "Toutes les réservations"}
        actions={
          <a
            href={`/api/admin/reservations${eventId ? `?event=${eventId}` : ""}`}
            className={buttonClass("outline", "md")}
          >
            <IconDownload /> Exporter en CSV
          </a>
        }
      />
      <EventFilter events={events.filter((e) => e.requires_reservation || e.reservations_count > 0)} value={eventId} />
      {selected && selected.requires_reservation && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            ["Réservations", selected.reservations_count],
            ["Places réservées", selected.reserved_places],
            ["Places restantes", selected.remaining_places ?? "∞"],
          ].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
              <p className="text-xs font-semibold text-ink-soft">{l}</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{v}</p>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6">
        <ReservationsTable reservations={reservations} showEvent={!eventId} names={names} />
      </div>
    </>
  );
}
