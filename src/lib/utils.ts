import type { PublicEvent, ReservationStatus } from "./types";

export const TIMEZONE = process.env.NEXT_PUBLIC_TIMEZONE ?? "Africa/Kinshasa";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIMEZONE,
    ...opts,
  }).format(new Date(iso));
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIMEZONE,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)} à ${formatTime(iso)}`;
}

export function formatShortDateTime(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIMEZONE,
  }).format(new Date(iso));
}

/** Décalage (minutes) du fuseau TIMEZONE à une date donnée. */
function tzOffsetMinutes(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return (asUtc - date.getTime()) / 60000;
}

/** ISO -> valeur d'un <input type="datetime-local"> dans le fuseau du site. */
export function toInputDateTime(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  const local = new Date(d.getTime() + tzOffsetMinutes(d) * 60000);
  return local.toISOString().slice(0, 16);
}

/** Valeur d'un <input type="datetime-local"> (fuseau du site) -> ISO UTC. */
export function fromInputDateTime(value: string) {
  const guess = new Date(`${value}:00Z`);
  const offset = tzOffsetMinutes(guess);
  return new Date(guess.getTime() - offset * 60000).toISOString();
}

export const RESERVATION_STATUS_LABEL: Record<ReservationStatus, string> = {
  pending: "En attente",
  validated: "Validée",
  used: "Utilisée",
  cancelled: "Annulée",
};

export type EventPublicState = {
  label: string;
  tone: "violet" | "orange" | "gray";
};

/** Statut affiché sur la carte événement de la vitrine. */
export function getEventState(e: PublicEvent): EventPublicState {
  const past = new Date(e.starts_at).getTime() <= Date.now();
  if (past) return { label: "Terminé", tone: "gray" };
  if (!e.requires_reservation) return { label: "Entrée libre", tone: "violet" };
  if (e.reservations_closed) return { label: "Réservations fermées", tone: "gray" };
  if (e.remaining_places !== null && e.remaining_places <= 0) return { label: "Complet", tone: "gray" };
  if (e.remaining_places !== null && e.remaining_places <= 10)
    return { label: `Plus que ${e.remaining_places} place${e.remaining_places > 1 ? "s" : ""}`, tone: "orange" };
  return { label: "Réservations ouvertes", tone: "orange" };
}

/** Lien wa.me à partir d'un numéro saisi librement. */
export function whatsappLink(phone: string, text?: string) {
  const digits = phone.replace(/[^\d]/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function siteUrl() {
  if (typeof window !== "undefined") return window.location.origin;
  return publicSiteUrl();
}

/** Adresse publique du site (côté serveur) : variable dédiée, sinon le domaine Vercel de production. */
export function publicSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function toCsv(rows: (string | number | null | undefined)[][]) {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = cell === null || cell === undefined ? "" : String(cell);
          return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(";"),
    )
    .join("\r\n");
}

export function isPast(iso: string) {
  return new Date(iso).getTime() <= Date.now();
}

/** Formatage d'un prix en franc congolais (CDF) ou dollar US (USD). Prêt pour les billets payants. */
export function formatPrice(amount: number, currency: "CDF" | "USD" = "CDF") {
  if (amount === 0) return "Gratuit";
  const n = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: currency === "USD" ? 2 : 0 }).format(amount);
  return `${n} ${currency}`;
}

export const CATEGORIES: { value: import("./types").EventCategory; label: string; hint: string }[] = [
  { value: "conference", label: "Conférence", hint: "Un orateur, un message" },
  { value: "atelier", label: "Atelier", hint: "Apprendre en pratiquant" },
  { value: "echange", label: "Échange", hint: "Discussion, partage" },
  { value: "priere", label: "Moment de prière", hint: "Prière, adoration" },
  { value: "concert", label: "Concert", hint: "Louange, musique" },
  { value: "autre", label: "Autre", hint: "Sortie, action sociale…" },
];

export function categoryLabel(c: string) {
  return CATEGORIES.find((x) => x.value === c)?.label ?? "Activité";
}


export const TICKET_STYLES: { value: import("./types").TicketStyle; label: string; hint: string }[] = [
  { value: "standard", label: "Standard", hint: "Billet blanc et violet" },
  { value: "vip", label: "VIP", hint: "Billet violet, accents orange" },
  { value: "vvip", label: "VVIP", hint: "Billet premium violet profond et orange" },
];

/** Prix le plus bas d'une liste de billets (pour « À partir de… »). */
export function lowestPrice(types: { price: number; currency: "CDF" | "USD" }[]) {
  const paid = types.filter((t) => Number(t.price) > 0);
  if (paid.length === 0) return null;
  // On privilégie l'affichage en CDF s'il existe.
  const cdf = paid.filter((t) => t.currency === "CDF");
  const pool = cdf.length ? cdf : paid;
  return pool.reduce((a, b) => (Number(b.price) < Number(a.price) ? b : a));
}
