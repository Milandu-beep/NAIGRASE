import { PageHeader } from "@/components/admin/PageHeader";
import { EventsAdminList } from "@/components/admin/EventsAdminList";
import { LinkButton } from "@/components/ui/Button";
import { getAdminEvents } from "@/lib/admin-data";

export default async function EventsPage() {
  const events = await getAdminEvents();
  return (
    <>
      <PageHeader
        title="Événements"
        description="Crée, publie et gère les réservations de chaque événement."
        actions={<LinkButton href="/admin/evenements/nouveau" variant="accent">+ Nouvel événement</LinkButton>}
      />
      <EventsAdminList events={events} />
    </>
  );
}
