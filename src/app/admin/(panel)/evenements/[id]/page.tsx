import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { EventForm } from "@/components/admin/EventForm";
import { LinkButton } from "@/components/ui/Button";
import { getAdminEvent } from "@/lib/admin-data";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getAdminEvent(id);
  if (!event) notFound();
  return (
    <>
      <PageHeader
        title="Modifier l'événement"
        description={event.title}
        actions={<LinkButton href={`/admin/reservations?event=${event.id}`} variant="outline">Voir les réservations</LinkButton>}
      />
      <EventForm event={event} />
    </>
  );
}
