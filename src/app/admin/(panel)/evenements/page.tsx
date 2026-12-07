import { PageHeader } from "@/components/admin/PageHeader";
import { Plus } from "lucide-react";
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
        actions={<LinkButton href="/admin/evenements/nouveau" variant="accent"><Plus className="size-4" aria-hidden /> Nouvelle activité</LinkButton>}
      />
      <EventsAdminList events={events} />
    </>
  );
}
