import type { Founder, PublicEvent, SiteContent, Ticket } from "./types";

/** Données de démonstration utilisées tant que Supabase n'est pas configuré. */
const inDays = (d: number, h = 18) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + d);
  date.setUTCHours(h - 1, 0, 0, 0);
  return date.toISOString();
};

export const demoContent: SiteContent = {
  cest_quoi:
    "Une communauté de jeunes qui ont décidé de ne plus marcher seuls, mais de naître, grandir et servir ensemble.",
  vision:
    "Nous sommes convaincus que Dieu ne veut pas seulement que nous soyons nés de nouveau, mais aussi que nous grandissions en Lui, et qu'après avoir grandi, nous Le servions. Et surtout, que nous ne le fassions pas seuls, mais ensemble.",
  mission:
    "Servir ensemble, c'est partager les peines comme les bons moments, partager les réussites comme les échecs, surmonter les épreuves ensemble, et surtout partager l'amour du prochain, qui est parmi les commandements de notre Seigneur Jésus-Christ.",
  hero_description:
    "Une communauté de jeunes chrétiens qui avancent ensemble : naître de nouveau, grandir dans la foi et servir les autres.",
  contact_email: "contact@naigrase.org",
  contact_phone: "+243 81 000 00 00",
  whatsapp: "+243 81 000 00 00",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
  tiktok: "https://tiktok.com",
  youtube: "",
};

export const demoFounders: Founder[] = [
  { id: "f1", name: "Prénom Nom", role: "Fondateur", bio: "Passionné par la jeunesse et le service, il porte la vision de NAIGRASE depuis le premier jour.", photo_url: null, sort_order: 0 },
  { id: "f2", name: "Prénom Nom", role: "Co-fondatrice", bio: "Elle accompagne les jeunes dans leur croissance spirituelle et coordonne les activités.", photo_url: null, sort_order: 1 },
  { id: "f3", name: "Prénom Nom", role: "Co-fondateur", bio: "Responsable des événements, il veille à ce que chacun trouve sa place dans la communauté.", photo_url: null, sort_order: 2 },
];

export const demoEvents: PublicEvent[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    title: "Concert de louange : Ensemble",
    location: "Kinshasa, Salle polyvalente",
    starts_at: inDays(12),
    description: "Une soirée de louange, d'adoration et de partage pour démarrer la saison ensemble.",
    poster_url: null,
    category: "concert",
    is_paid: true,
    ticket_types: [
      { id: "t-std", name: "Standard", price: 10000, currency: "CDF", style: "standard", benefits: [], max_places: null, remaining: null },
      { id: "t-vip", name: "VIP", price: 25000, currency: "CDF", style: "vip", benefits: ["Place assise devant", "Boisson offerte"], max_places: 30, remaining: 12 },
      { id: "t-vvip", name: "VVIP", price: 50, currency: "USD", style: "vvip", benefits: ["Premier rang", "Rencontre avec les artistes", "Cadeau souvenir"], max_places: 10, remaining: 4 },
    ],
    max_places: 150,
    requires_reservation: true,
    reservations_closed: false,
    reserved_places: 143,
    remaining_places: 7,
    reservation_open: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    title: "Atelier : Grandir dans la foi",
    location: "Kinshasa, Centre-ville",
    starts_at: inDays(26, 10),
    description: "Un temps d'enseignement et d'échanges en petits groupes autour de la croissance spirituelle.",
    poster_url: null,
    category: "atelier",
    is_paid: false,
    ticket_types: [],
    max_places: null,
    requires_reservation: false,
    reservations_closed: false,
    reserved_places: 0,
    remaining_places: null,
    reservation_open: false,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    title: "Conférence : Servir ensemble",
    location: "Kinshasa, Gombe",
    starts_at: inDays(19, 15),
    description: "Une conférence pour découvrir comment mettre nos dons au service des autres.",
    poster_url: null,
    category: "conference",
    is_paid: false,
    ticket_types: [{ id: "t-free", name: "Standard", price: 0, currency: "CDF", style: "standard", benefits: [], max_places: null, remaining: null }],
    max_places: 200,
    requires_reservation: true,
    reservations_closed: false,
    reserved_places: 64,
    remaining_places: 136,
    reservation_open: true,
  },
];

export function demoTicket(eventId: string, fullName: string, whatsapp: string, places: number, ticketTypeId?: string): Ticket {
  const e = demoEvents.find((x) => x.id === eventId) ?? demoEvents[0];
  const t = e.ticket_types.find((x) => x.id === ticketTypeId) ?? e.ticket_types[0];
  return {
    id: crypto.randomUUID(),
    ticket_number: `NGR-DEMO${Math.floor(Math.random() * 90 + 10)}`,
    full_name: fullName,
    whatsapp,
    places,
    status: "pending",
    created_at: new Date().toISOString(),
    event_id: e.id,
    event_title: e.title,
    event_location: e.location,
    event_starts_at: e.starts_at,
    event_category: e.category,
    ticket_type_name: t?.name ?? "Standard",
    ticket_style: t?.style ?? "standard",
    unit_price: e.is_paid ? Number(t?.price ?? 0) : 0,
    currency: t?.currency ?? "CDF",
    benefits: t?.benefits ?? [],
  };
}
