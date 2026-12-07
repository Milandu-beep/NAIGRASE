import "server-only";
import { createClient } from "./supabase/server";
import type { EventRow, Founder, Reservation, SiteContent, TicketType } from "./types";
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
    .select("*, reservations!reservations_event_id_fkey(places, status)")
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

export interface AdminEventDetail extends EventRow {
  ticket_types: (TicketType & { reserved: number })[];
  reserved_places: number;
}

export async function getAdminEvent(id: string): Promise<AdminEventDetail | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("*, ticket_types!ticket_types_event_id_fkey(*), reservations!reservations_event_id_fkey(places, status, ticket_type_id)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const { reservations, ticket_types, ...e } = data as EventRow & {
    ticket_types: TicketType[];
    reservations: Pick<Reservation, "places" | "status" | "ticket_type_id">[];
  };
  const active = (reservations ?? []).filter((r) => r.status !== "cancelled");
  return {
    ...e,
    reserved_places: active.reduce((s, r) => s + r.places, 0),
    ticket_types: (ticket_types ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t) => ({
        ...t,
        price: Number(t.price),
        reserved: active.filter((r) => r.ticket_type_id === t.id).reduce((s, r) => s + r.places, 0),
      })),
  };
}

export type AdminReservation = Reservation & { event_title: string; ticket_type_name: string; ticket_style: TicketType["style"] };

export async function getReservations(eventId?: string): Promise<AdminReservation[]> {
  const supabase = await createClient();
  let query = supabase
    .from("reservations")
    .select("*, events!reservations_event_id_fkey(title), ticket_types!reservations_ticket_type_id_fkey(name, style)")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (eventId) query = query.eq("event_id", eventId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((r) => {
    const { events, ticket_types, ...rest } = r as Reservation & {
      events: { title: string } | { title: string }[] | null;
      ticket_types: { name: string; style: TicketType["style"] } | { name: string; style: TicketType["style"] }[] | null;
    };
    const ev = Array.isArray(events) ? events[0] : events;
    const tt = Array.isArray(ticket_types) ? ticket_types[0] : ticket_types;
    return {
      ...rest,
      unit_price: Number(rest.unit_price ?? 0),
      event_title: ev?.title ?? "",
      ticket_type_name: tt?.name ?? "Standard",
      ticket_style: tt?.style ?? "standard",
    };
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

export interface AdminProfile {
  user_id: string;
  email: string | null;
  display_name: string;
  avatar_url: string | null;
  must_change_password: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export async function getMyAdmin(): Promise<AdminProfile | null> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return null;
  const { data } = await supabase.from("admins").select("*").eq("user_id", uid).maybeSingle();
  return (data as AdminProfile) ?? null;
}

export async function getTeam(): Promise<AdminProfile[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("admins").select("*").order("created_at");
  return (data ?? []) as AdminProfile[];
}

/** id -> prénom affiché, pour la traçabilité (créé par / modifié par). */
export async function getAdminNames(): Promise<Record<string, string>> {
  const team = await getTeam();
  return Object.fromEntries(team.map((a) => [a.user_id, a.display_name || a.email || "Admin"]));
}
