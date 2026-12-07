import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/actions/guard";
import { getAdminNames, getReservations } from "@/lib/admin-data";
import { RESERVATION_STATUS_LABEL, formatShortDateTime, toCsv } from "@/lib/utils";

/** Export CSV des réservations (toutes ou d'un événement via ?event=ID). */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const eventId = request.nextUrl.searchParams.get("event") ?? undefined;
  const [rows, names] = await Promise.all([getReservations(eventId), getAdminNames()]);

  const csv = toCsv([
    ["Nom", "WhatsApp / Téléphone", "Activité", "Billet", "Places", "Prix unitaire", "Montant", "Devise", "N° billet", "Date de réservation", "Statut", "Entrée validée le", "Modifié par"],
    ...rows.map((r) => [
      r.full_name,
      r.whatsapp,
      r.event_title,
      r.ticket_type_name,
      r.places,
      Number(r.unit_price),
      Number(r.unit_price) * r.places,
      r.currency,
      r.ticket_number,
      formatShortDateTime(r.created_at),
      RESERVATION_STATUS_LABEL[r.status],
      r.used_at ? formatShortDateTime(r.used_at) : "",
      r.updated_by ? (names[r.updated_by] ?? "") : "",
    ]),
  ]);

  const date = new Date().toISOString().slice(0, 10);
  // BOM UTF-8 + séparateur ";" : s'ouvre correctement dans Excel (FR).
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reservations-naigrase-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
