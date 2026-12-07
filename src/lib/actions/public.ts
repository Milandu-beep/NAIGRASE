"use server";

import { withBilletTheme } from "@/lib/data";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { pushPendingNotifications } from "@/lib/push";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { demoTicket } from "@/lib/demo";
import type { ActionResult, Ticket } from "@/lib/types";

export async function createReservation(input: {
  eventId: string;
  fullName: string;
  whatsapp: string;
  places: number;
  ticketTypeId?: string | null;
}): Promise<ActionResult<Ticket>> {
  const fullName = input.fullName.trim();
  const whatsapp = input.whatsapp.trim();
  const places = Math.floor(Number(input.places));

  if (fullName.length < 2) return { ok: false, error: "Merci d'indiquer votre nom complet." };
  if (!/^\+?[0-9 ().-]{6,30}$/.test(whatsapp)) return { ok: false, error: "Numéro WhatsApp invalide." };
  if (!places || places < 1 || places > 20) return { ok: false, error: "Nombre de places invalide (1 à 20)." };

  if (!isSupabaseConfigured) {
    return { ok: true, data: demoTicket(input.eventId, fullName, whatsapp, places, input.ticketTypeId ?? undefined) };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reserve_billet", {
    p_event_id: input.eventId,
    p_full_name: fullName,
    p_whatsapp: whatsapp,
    p_places: places,
    p_ticket_type_id: input.ticketTypeId || null,
  });

  if (error) {
    // Les erreurs métier (P0001) ont un message lisible en français.
    return { ok: false, error: error.code === "P0001" ? error.message : "Une erreur est survenue. Réessayez." };
  }
  const ticket = (data as Ticket[] | null)?.[0];
  if (!ticket) return { ok: false, error: "Une erreur est survenue. Réessayez." };

  revalidatePath("/");
  after(pushPendingNotifications);
  return { ok: true, data: await withBilletTheme(supabase, ticket) };
}
