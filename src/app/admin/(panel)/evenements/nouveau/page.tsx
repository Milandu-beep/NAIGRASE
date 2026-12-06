import { PageHeader } from "@/components/admin/PageHeader";
import { EventForm } from "@/components/admin/EventForm";

export default function NewEventPage() {
  return (
    <>
      <PageHeader title="Nouvel événement" />
      <EventForm />
    </>
  );
}
