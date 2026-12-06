import "server-only";
import { createClient } from "./supabase/server";
import type { EventRow, Founder, Reservation, SiteContent } from "./types";
import { getSiteContent } from "./data";

export interface AdminEvent extends EventRow {
  reserved_places: number;
  reservations_count: number;
  remaining_places: number | null;
  reservation_open: boolean;
}

export async function getAdminEvents(): Promise<AdminEvent[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*, reservations(places, status)")
    .order("starts_at", { ascending: false });
  if (error) throw error;
  const now = Date.now();
  return (data ?? []).map((row) => {
    const { reservations, ...e } = row as EventRow & { reservations: Pick<Reservation, "places" | "status">[] };
    const active = (reservations ?? []).filter((r) => r.status !== "cancelled");
    const reserved = active.reduce((s, r) => s + r.places, 0);
    const remaining = e.max_places === null ? null : Math.max(e.max_places - reserved, 0);
    return {
      ...e,
      reserved_places: reserved,
      reservations_count: active.length,
      remaining_places: remaining,
      reservation_open:
        e.requires_reservation &&
        !e.reservations_closed &&
        new Date(e.starts_at).getTime() > now &&
        (remaining === null || remaining > 0),
    };
  });
}

export async function getAdminEvent(id: string): Promise<EventRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  return (data as EventRow) ?? null;
}

export async function getReservations(eventId?: string): Promise<(Reservation & { event_title: string })[]> {
  const supabase = await createClient();
  let query = supabase
    .from("reservations")
    .select("*, events(title)")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (eventId) query = query.eq("event_id", eventId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((r) => {
    const { events, ...rest } = r as Reservation & { events: { title: string } | { title: string }[] | null };
    const ev = Array.isArray(events) ? events[0] : events;
    return { ...rest, event_title: ev?.title ?? "" };
  });
}

export async function getAdminFounders(): Promise<Founder[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("founders")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []) as Founder[];
}

export async function getAdminContent(): Promise<SiteContent> {
  return getSiteContent();
}
