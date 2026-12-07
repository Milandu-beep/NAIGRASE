/** Devises acceptées (en attendant l'intégration du paiement). */
export type Currency = "CDF" | "USD";

export type EventStatus = "draft" | "published";
export type EventCategory = "conference" | "atelier" | "echange" | "priere" | "concert" | "autre";
export type TicketStyle = "standard" | "vip" | "vvip";
/** Apparence du billet : selon la catégorie (Standard/VIP/VVIP) ou tirée de l'affiche. */
export type BilletTheme = "naigrase" | "affiche";
export type ReservationStatus = "pending" | "validated" | "used" | "cancelled";

export interface EventRow {
  id: string;
  title: string;
  location: string;
  starts_at: string;
  description: string;
  poster_url: string | null;
  max_places: number | null;
  status: EventStatus;
  category: EventCategory;
  is_paid: boolean;
  requires_reservation: boolean;
  reservations_closed: boolean;
  billet_theme: BilletTheme;
  poster_color: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

/** Événement tel que renvoyé par la fonction SQL get_published_events(). */
export interface PublicEvent {
  id: string;
  title: string;
  location: string;
  starts_at: string;
  description: string;
  poster_url: string | null;
  category: EventCategory;
  is_paid: boolean;
  max_places: number | null;
  requires_reservation: boolean;
  reservations_closed: boolean;
  reserved_places: number;
  remaining_places: number | null;
  reservation_open: boolean;
  ticket_types: PublicTicketType[];
}

/** Catégorie de billet telle qu'affichée sur la vitrine. */
export interface PublicTicketType {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  style: TicketStyle;
  benefits: string[];
  max_places: number | null;
  remaining: number | null;
}

/** Catégorie de billet : Standard, VIP, VVIP… */
export interface TicketType {
  id: string;
  event_id: string;
  name: string;
  price: number;
  currency: Currency;
  style: TicketStyle;
  max_places: number | null;
  benefits: string[];
  is_default: boolean;
  sort_order: number;
}

export interface Reservation {
  id: string;
  event_id: string;
  ticket_type_id: string | null;
  full_name: string;
  whatsapp: string;
  places: number;
  ticket_number: string;
  status: ReservationStatus;
  unit_price: number;
  currency: Currency;
  updated_by: string | null;
  used_at: string | null;
  created_at: string;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  full_name: string;
  whatsapp: string;
  places: number;
  status: ReservationStatus;
  created_at: string;
  event_id: string;
  event_title: string;
  event_location: string;
  event_starts_at: string;
  event_category: EventCategory;
  ticket_type_name: string;
  ticket_style: TicketStyle;
  unit_price: number;
  currency: Currency;
  benefits: string[];
  /** Thème (ajouté par l'application, fonction billet_theme). */
  poster_url?: string | null;
  billet_theme?: BilletTheme;
  poster_color?: string | null;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  sort_order: number;
}

export type ContentKey =
  | "cest_quoi"
  | "vision"
  | "mission"
  | "hero_description"
  | "contact_email"
  | "contact_phone"
  | "whatsapp"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "youtube";

export type SiteContent = Record<ContentKey, string>;

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };
