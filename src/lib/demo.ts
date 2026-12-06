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
    title: "Soirée de louange : Ensemble",
    location: "Kinshasa, Salle polyvalente",
    starts_at: inDays(12),
    description: "Une soirée de louange, d'adoration et de partage pour démarrer la saison ensemble.",
    poster_url: null,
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
    max_places: null,
    requires_reservation: false,
    reservations_closed: false,
    reserved_places: 0,
    remaining_places: null,
    reservation_open: false,
  },
];

export function demoTicket(eventId: string, fullName: string, whatsapp: string, places: number): Ticket {
  const e = demoEvents.find((x) => x.id === eventId) ?? demoEvents[0];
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
    ticket_type_name: "Standard",
  };
}
