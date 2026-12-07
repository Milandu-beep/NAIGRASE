import { notFound } from "next/navigation";
import { EventEditor } from "@/components/admin/EventEditor";
import { getAdminEvent, getAdminNames } from "@/lib/admin-data";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, names] = await Promise.all([getAdminEvent(id), getAdminNames()]);
  if (!event) notFound();
  // key : réinitialise l'état local après chaque enregistrement
  return <EventEditor key={event.updated_at} event={event} names={names} />;
}
