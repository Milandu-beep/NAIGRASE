import { PageHeader } from "@/components/admin/PageHeader";
import { EventsAdminList } from "@/components/admin/EventsAdminList";
import { LinkButton } from "@/components/ui/Button";
import { getAdminEvents } from "@/lib/admin-data";

export default async function EventsPage() {
  const events = await getAdminEvents();
  return (
    <>
      <PageHeader
        title="Nouveautés"
        description="Conférences, ateliers, échanges, prières, concerts… Crée, publie et suis les réservations."
        actions={<LinkButton href="/admin/evenements/nouveau" variant="accent">+ Nouvelle activité</LinkButton>}
      />
      <EventsAdminList events={events} />
    </>
  );
}
