import { notFound } from "next/navigation";
import { EventEditor } from "@/components/admin/EventEditor";
import { getAdminEvent } from "@/lib/admin-data";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getAdminEvent(id);
  if (!event) notFound();
  // key : réinitialise l'état local après chaque enregistrement
  return <EventEditor key={event.updated_at} event={event} />;
}
