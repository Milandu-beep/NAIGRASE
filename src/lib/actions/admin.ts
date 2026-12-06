"use server";

import { revalidatePath } from "next/cache";
import { errorMessage, requireAdmin } from "./guard";
import type { ActionResult, ContentKey, EventStatus, ReservationStatus } from "@/lib/types";

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

/* ---------------------------- Événements ---------------------------- */

export interface EventInput {
  id?: string;
  title: string;
  location: string;
  starts_at: string; // ISO
  description: string;
  poster_url: string | null;
  max_places: number | null;
  status: EventStatus;
  requires_reservation: boolean;
  reservations_closed: boolean;
}

export async function saveEvent(input: EventInput): Promise<ActionResult<{ id: string }>> {
  try {
    const supabase = await requireAdmin();
    if (!input.title.trim()) return { ok: false, error: "Le thème est obligatoire." };
    if (!input.starts_at || Number.isNaN(Date.parse(input.starts_at)))
      return { ok: false, error: "La date et l'heure sont obligatoires." };

    const row = {
      title: input.title.trim(),
      location: input.location.trim(),
      starts_at: input.starts_at,
      description: input.description.trim(),
      poster_url: input.poster_url || null,
      max_places: input.max_places && input.max_places > 0 ? Math.floor(input.max_places) : null,
      status: input.status,
      requires_reservation: input.requires_reservation,
      reservations_closed: input.reservations_closed,
    };

    if (input.id) {
      const { error } = await supabase.from("events").update(row).eq("id", input.id);
      if (error) throw error;
      // Garde le type de billet par défaut aligné sur la capacité de l'événement.
      await supabase.from("ticket_types").update({ max_places: row.max_places }).eq("event_id", input.id).eq("is_default", true);
      refresh();
      return { ok: true, data: { id: input.id } };
    }
    const { data, error } = await supabase.from("events").insert(row).select("id").single();
    if (error) throw error;
    await supabase.from("ticket_types").update({ max_places: row.max_places }).eq("event_id", data.id).eq("is_default", true);
    refresh();
    return { ok: true, data: { id: data.id } };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function setEventStatus(id: string, status: EventStatus): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("events").update({ status }).eq("id", id);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function setReservationsClosed(id: string, closed: boolean): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("events").update({ reservations_closed: closed }).eq("id", id);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/* --------------------------- Réservations --------------------------- */

export async function setReservationStatus(id: string, status: ReservationStatus): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("reservations")
      .update({ status, used_at: status === "used" ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export interface ScanResult {
  id: string;
  ticket_number: string;
  full_name: string;
  whatsapp: string;
  places: number;
  status: ReservationStatus;
  used_at: string | null;
  event_title: string;
  event_starts_at: string;
}

/** Cherche une réservation à partir du contenu du QR code (ID) ou du numéro de ticket. */
export async function lookupReservation(code: string): Promise<ActionResult<ScanResult>> {
  try {
    const supabase = await requireAdmin();
    const value = code.trim();
    if (!value) return { ok: false, error: "Code vide." };
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    const query = supabase
      .from("reservations")
      .select("id, ticket_number, full_name, whatsapp, places, status, used_at, events(title, starts_at)");
    const { data, error } = isUuid
      ? await query.eq("id", value).maybeSingle()
      : await query.eq("ticket_number", value.toUpperCase()).maybeSingle();
    if (error) throw error;
    if (!data) return { ok: false, error: "Aucun ticket ne correspond à ce code." };
    const ev = (Array.isArray(data.events) ? data.events[0] : data.events) as { title: string; starts_at: string } | null;
    return {
      ok: true,
      data: {
        id: data.id,
        ticket_number: data.ticket_number,
        full_name: data.full_name,
        whatsapp: data.whatsapp,
        places: data.places,
        status: data.status,
        used_at: data.used_at,
        event_title: ev?.title ?? "",
        event_starts_at: ev?.starts_at ?? "",
      },
    };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/** Valide l'entrée le jour J : En attente / Validée -> Utilisée. */
export async function checkInReservation(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await supabase
      .from("reservations")
      .update({ status: "used", used_at: new Date().toISOString() })
      .eq("id", id)
      .in("status", ["pending", "validated"])
      .select("id");
    if (error) throw error;
    if (!data?.length) return { ok: false, error: "Ce ticket a déjà été utilisé ou est annulé." };
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/* ---------------------------- Fondateurs ---------------------------- */

export interface FounderInput {
  id?: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  sort_order: number;
}

export async function saveFounder(input: FounderInput): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    if (!input.name.trim()) return { ok: false, error: "Le nom est obligatoire." };
    const row = {
      name: input.name.trim(),
      role: input.role.trim(),
      bio: input.bio.trim(),
      photo_url: input.photo_url || null,
      sort_order: Number(input.sort_order) || 0,
    };
    const { error } = input.id
      ? await supabase.from("founders").update(row).eq("id", input.id)
      : await supabase.from("founders").insert(row);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function deleteFounder(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("founders").delete().eq("id", id);
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/* ----------------------------- Contenu ------------------------------ */

const CONTENT_KEYS: ContentKey[] = [
  "cest_quoi", "vision", "mission", "hero_description",
  "contact_email", "contact_phone", "whatsapp", "facebook", "instagram", "tiktok", "youtube",
];

export async function saveContent(values: Partial<Record<ContentKey, string>>): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const rows = Object.entries(values)
      .filter(([k]) => CONTENT_KEYS.includes(k as ContentKey))
      .map(([key, value]) => ({ key, value: (value ?? "").trim(), updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("site_content").upsert(rows, { onConflict: "key" });
    if (error) throw error;
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}
