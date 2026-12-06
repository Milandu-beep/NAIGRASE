"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Field";
import { formatShortDateTime } from "@/lib/utils";
import type { AdminEvent } from "@/lib/admin-data";

export function EventFilter({ events, value }: { events: AdminEvent[]; value?: string }) {
  const router = useRouter();
  return (
    <div className="max-w-xl">
      <label htmlFor="event-filter" className="sr-only">Événement</label>
      <Select
        id="event-filter"
        value={value ?? ""}
        onChange={(e) => router.push(e.target.value ? `/admin/reservations?event=${e.target.value}` : "/admin/reservations")}
      >
        <option value="">Tous les événements</option>
        {events.map((e) => (
          <option key={e.id} value={e.id}>
            {e.title} ({formatShortDateTime(e.starts_at)})
          </option>
        ))}
      </Select>
    </div>
  );
}
