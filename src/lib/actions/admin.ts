"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { pushPendingNotifications } from "@/lib/push";
import { errorMessage, requireAdmin } from "./guard";
import type { ActionResult, BilletTheme, ContentKey, Currency, EventCategory, EventStatus, ReservationStatus, TicketStyle } from "@/lib/types";

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  after(pushPendingNotifications);
}

/* ---------------------------- Événements ---------------------------- */

export interface TierInput {
  id?: string;
  name: string;
  price: number;
  currency: Currency;
  style: TicketStyle;
  max_places: number | null;
  benefits: string[];
}

export interface EventInput {
  id?: string;
  category: EventCategory;
  title: string;
  location: string;
  starts_at: string; // ISO
  description: string;
  poster_url: string | null;
  poster_color: string | null;
  billet_theme: BilletTheme;
  max_places: number | null;
  status: EventStatus;
  requires_reservation: boolean;
  is_paid: boolean;
  reservations_closed: boolean;
  tiers: TierInput[];
}

const CATEGORIES: EventCategory[] = ["conference", "atelier", "echange", "priere", "concert", "autre"];

export async function saveEvent(input: EventInput): Promise<ActionResult<{ id: string }>> {
  try {
    const supabase = await requireAdmin();
    if (!input.title.trim()) return { ok: false, error: "Donne un thème / titre à l'activité." };
    if (!input.starts_at || Number.isNaN(Date.parse(input.starts_at)))
      return { ok: false, error: "Indique la date et l'heure." };
    if (!CATEGORIES.includes(input.category)) return { ok: false, error: "Type d'activité invalide." };

    const tiers = (input.tiers ?? []).map((t) => ({ ...t, name: t.name.trim() })).filter((t) => t.name);
    if (input.requires_reservation) {
      if (tiers.length === 0) return { ok: false, error: "Ajoute au moins une catégorie de billet." };
      const names = new Set(tiers.map((t) => t.name.toLowerCase()));
      if (names.size !== tiers.length) return { ok: false, error: "Deux catégories de billets portent le même nom." };
      if (input.is_paid && tiers.some((t) => !(Number(t.price) > 0)))
        return { ok: false, error: "Indique un montant pour chaque billet payant." };
    }

    const row = {
      category: input.category,
      title: input.title.trim(),
      location: input.location.trim(),
      starts_at: input.starts_at,
      description: input.description.trim(),
      poster_url: input.poster_url || null,
      poster_color: input.poster_url && /^#[0-9a-f]{6}$/i.test(input.poster_color ?? "") ? input.poster_color : null,
      billet_theme: input.billet_theme === "affiche" && input.poster_url ? "affiche" : "naigrase",
      max_places: input.max_places && input.max_places > 0 ? Math.floor(input.max_places) : null,
      status: input.status,
      requires_reservation: input.requires_reservation,
      is_paid: input.requires_reservation ? input.is_paid : false,
      reservations_closed: input.reservations_closed,
    };

    let eventId = input.id;
    if (eventId) {
      const { error } = await supabase.from("events").update(row).eq("id", eventId);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from("events").insert(row).select("id").single();
      if (error) throw error;
      eventId = data.id as string;
    }

    // Synchronisation des catégories de billets (seulement si réservation)
    if (input.requires_reservation) {
      const { data: existing, error: exErr } = await supabase.from("ticket_types").select("id, name").eq("event_id", eventId);
      if (exErr) throw exErr;
      const keep = new Set(tiers.map((t) => t.id).filter(Boolean));
      const toDelete = (existing ?? []).filter((t) => !keep.has(t.id));
      if (toDelete.length) {
        const { count } = await supabase
          .from("reservations")
          .select("id", { count: "exact", head: true })
          .in("ticket_type_id", toDelete.map((t) => t.id))
          .neq("status", "cancelled");
        if (count && count > 0) {
          return { ok: false, error: `Impossible de retirer « ${toDelete.map((t) => t.name).join(", ")} » : des billets ont déjà été réservés.` };
        }
        const { error } = await supabase.from("ticket_types").delete().in("id", toDelete.map((t) => t.id));
        if (error) throw error;
      }
      // Libère l'index « un seul billet par défaut » avant de réécrire.
      await supabase.from("ticket_types").update({ is_default: false }).eq("event_id", eventId);
      for (const [i, t] of tiers.entries()) {
        const data = {
          event_id: eventId,
          name: t.name,
          price: row.is_paid ? Math.max(0, Number(t.price) || 0) : 0,
          currency: t.currency === "USD" ? "USD" : "CDF",
          style: t.style,
          max_places: t.max_places && t.max_places > 0 ? Math.floor(t.max_places) : null,
          benefits: t.benefits.map((b) => b.trim()).filter(Boolean),
          is_default: i === 0,
          sort_order: i,
        };
        const { error } = t.id
          ? await supabase.from("ticket_types").update(data).eq("id", t.id)
          : await supabase.from("ticket_types").insert(data);
        if (error) throw error;
      }
    }

    refresh();
    return { ok: true, data: { id: eventId! } };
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
  ticket_type_name: string;
  ticket_style: TicketStyle;
  unit_price: number;
  currency: Currency;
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
      .select("id, ticket_number, full_name, whatsapp, places, status, used_at, unit_price, currency, events!reservations_event_id_fkey(title, starts_at), ticket_types!reservations_ticket_type_id_fkey(name, style)");
    const { data, error } = isUuid
      ? await query.eq("id", value).maybeSingle()
      : await query.eq("ticket_number", value.toUpperCase()).maybeSingle();
    if (error) throw error;
    if (!data) return { ok: false, error: "Aucun billet ne correspond à ce code." };
    const ev = (Array.isArray(data.events) ? data.events[0] : data.events) as { title: string; starts_at: string } | null;
    const tt = (Array.isArray(data.ticket_types) ? data.ticket_types[0] : data.ticket_types) as { name: string; style: TicketStyle } | null;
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
        ticket_type_name: tt?.name ?? "Standard",
        ticket_style: tt?.style ?? "standard",
        unit_price: Number(data.unit_price ?? 0),
        currency: (data.currency as Currency) ?? "CDF",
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
    if (!data?.length) return { ok: false, error: "Ce billet a déjà été utilisé ou est annulé." };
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
