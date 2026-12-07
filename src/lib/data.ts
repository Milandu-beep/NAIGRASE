import "server-only";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";
import { demoContent, demoEvents, demoFounders } from "./demo";
import type { Founder, PublicEvent, SiteContent, Ticket } from "./types";

export async function getSiteContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured) return demoContent;
  const supabase = await createClient();
  const { data } = await supabase.from("site_content").select("key, value");
  const content = { ...demoContent, contact_email: "", contact_phone: "", whatsapp: "", facebook: "", instagram: "", tiktok: "", youtube: "" };
  for (const row of data ?? []) {
    if (row.key in content) content[row.key as keyof SiteContent] = row.value;
  }
  return content;
}

export async function getFounders(): Promise<Founder[]> {
  if (!isSupabaseConfigured) return demoFounders;
  const supabase = await createClient();
  const { data } = await supabase
    .from("founders")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []) as Founder[];
}

export async function getPublishedEvents(): Promise<PublicEvent[]> {
  if (!isSupabaseConfigured) return demoEvents;
  const supabase = await createClient();
  const { data } = await supabase.rpc("list_published_events");
  return (data ?? []) as PublicEvent[];
}

export async function getTicket(id: string): Promise<Ticket | null> {
  if (!isSupabaseConfigured) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_billet", { p_id: id });
  const ticket = ((data as Ticket[] | null)?.[0] ?? null) as Ticket | null;
  return ticket ? withBilletTheme(supabase, ticket) : null;
}

/** Ajoute l'apparence choisie par l'organisateur (couleurs NAIGRASE ou affiche). */
export async function withBilletTheme(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ticket: Ticket,
): Promise<Ticket> {
  const { data } = await supabase.rpc("billet_theme", { p_event_id: ticket.event_id });
  const theme = (data as Pick<Ticket, "poster_url" | "billet_theme" | "poster_color">[] | null)?.[0];
  return theme ? { ...ticket, ...theme } : ticket;
}
