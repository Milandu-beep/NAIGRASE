import type { AdminEventDetail } from "@/lib/admin-data";
import type { EventInput } from "@/lib/actions/admin";
import { fromInputDateTime, toInputDateTime } from "@/lib/utils";
import type { BilletTheme, Currency, EventCategory, EventStatus, TicketStyle } from "@/lib/types";

export interface TierDraft {
  key: string; // clé locale (React)
  id?: string; // id en base si existant
  name: string;
  price: number;
  currency: Currency;
  style: TicketStyle;
  max_places: number | null;
  benefits: string[];
}

export interface EventDraft {
  id?: string;
  category: EventCategory;
  requires_reservation: boolean;
  is_paid: boolean;
  title: string;
  location: string;
  starts_at: string; // valeur datetime-local (fuseau du site)
  description: string;
  poster_url: string | null;
  poster_color: string | null;
  billet_theme: BilletTheme;
  max_places: number | null;
  status: EventStatus;
  reservations_closed: boolean;
  tiers: TierDraft[];
}

let n = 0;
export const newKey = () => `t${Date.now()}${n++}`;

export const TIER_PRESETS: Record<"standard" | "vip" | "vvip", Omit<TierDraft, "key">> = {
  standard: { name: "Standard", price: 0, currency: "CDF", style: "standard", max_places: null, benefits: [] },
  vip: { name: "VIP", price: 0, currency: "CDF", style: "vip", max_places: null, benefits: ["Place réservée devant"] },
  vvip: { name: "VVIP", price: 0, currency: "USD", style: "vvip", max_places: null, benefits: ["Premier rang", "Accueil personnalisé"] },
};

export function emptyDraft(): EventDraft {
  return {
    category: "conference",
    requires_reservation: false,
    is_paid: false,
    title: "",
    location: "",
    starts_at: "",
    description: "",
    poster_url: null,
    poster_color: null,
    billet_theme: "naigrase",
    max_places: null,
    status: "draft",
    reservations_closed: false,
    tiers: [{ key: newKey(), ...TIER_PRESETS.standard }],
  };
}


export function draftFromEvent(e: AdminEventDetail): EventDraft {
  return {
    id: e.id,
    category: e.category,
    requires_reservation: e.requires_reservation,
    is_paid: e.is_paid,
    title: e.title,
    location: e.location,
    starts_at: toInputDateTime(e.starts_at),
    description: e.description,
    poster_url: e.poster_url,
    poster_color: e.poster_color ?? null,
    billet_theme: e.billet_theme ?? "naigrase",
    max_places: e.max_places,
    status: e.status,
    reservations_closed: e.reservations_closed,
    tiers: e.ticket_types.length
      ? e.ticket_types.map((t) => ({
          key: t.id,
          id: t.id,
          name: t.name,
          price: Number(t.price),
          currency: t.currency,
          style: t.style,
          max_places: t.max_places,
          benefits: t.benefits ?? [],
        }))
      : [{ key: newKey(), ...TIER_PRESETS.standard }],
  };
}

export function inputFromDraft(d: EventDraft): EventInput {
  return {
    id: d.id,
    category: d.category,
    title: d.title,
    location: d.location,
    starts_at: d.starts_at ? fromInputDateTime(d.starts_at) : "",
    description: d.description,
    poster_url: d.poster_url,
    poster_color: d.poster_color,
    billet_theme: d.billet_theme,
    max_places: d.max_places,
    status: d.status,
    requires_reservation: d.requires_reservation,
    is_paid: d.is_paid,
    reservations_closed: d.reservations_closed,
    tiers: d.tiers.map((t) => ({ id: t.id, name: t.name, price: t.price, currency: t.currency, style: t.style, max_places: t.max_places, benefits: t.benefits })),
  };
}
