"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { setReservationStatus } from "@/lib/actions/admin";
import { RESERVATION_STATUS_LABEL, cn, formatPrice, formatShortDateTime, whatsappLink } from "@/lib/utils";
import type { ReservationStatus, TicketStyle } from "@/lib/types";
import type { AdminReservation } from "@/lib/admin-data";

const TONE: Record<ReservationStatus, BadgeTone> = {
  pending: "orange",
  validated: "violet",
  used: "solid",
  cancelled: "gray",
};

type Row = AdminReservation;

function BilletPill({ name, style }: { name: string; style: TicketStyle }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
        style === "standard" && "bg-brand-50 text-brand",
        style === "vip" && "bg-brand text-white",
        style === "vvip" && "bg-accent text-white",
      )}
    >
      {name}
    </span>
  );
}

const amount = (r: Row) => (Number(r.unit_price) > 0 ? formatPrice(Number(r.unit_price) * r.places, r.currency) : "Gratuit");

export function ReservationsTable({ reservations, showEvent, names = {} }: { reservations: Row[]; showEvent: boolean; names?: Record<string, string> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  const [q, setQ] = useState("");

  const filtered = q
    ? reservations.filter((r) =>
        `${r.full_name} ${r.whatsapp} ${r.ticket_number}`.toLowerCase().includes(q.toLowerCase()),
      )
    : reservations;

  function update(id: string, status: ReservationStatus) {
    setBusy(id);
    setError(undefined);
    startTransition(async () => {
      const res = await setReservationStatus(id, status);
      if (!res.ok) setError(res.error);
      router.refresh();
      setBusy(undefined);
    });
  }

  const actions = (r: Row) => (
    <div className="flex flex-wrap gap-2">
      {r.status !== "validated" && r.status !== "used" && (
        <Button size="sm" loading={pending && busy === r.id} onClick={() => update(r.id, "validated")}>
          Valider
        </Button>
      )}
      {r.status !== "cancelled" && r.status !== "used" && (
        <Button size="sm" variant="danger" loading={pending && busy === r.id} onClick={() => update(r.id, "cancelled")}>
          Annuler
        </Button>
      )}
      {(r.status === "cancelled" || r.status === "used") && (
        <Button size="sm" variant="ghost" loading={pending && busy === r.id} onClick={() => update(r.id, "pending")}>
          Remettre en attente
        </Button>
      )}
    </div>
  );

  return (
    <div className="rounded-3xl bg-white shadow-soft">
      <div className="p-4 sm:p-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un nom, un numéro, un billet…"
          className="h-11 w-full rounded-full border border-line bg-surface px-4 text-sm focus:border-brand focus:outline-none sm:max-w-sm"
        />
        {error && <p className="mt-3 text-sm text-accent-600">{error}</p>}
      </div>

      {filtered.length === 0 ? (
        <p className="px-5 pb-8 text-center text-sm text-ink-soft">Aucune réservation.</p>
      ) : (
        <>
          {/* Mobile : cartes */}
          <ul className="space-y-3 px-4 pb-4 md:hidden">
            {filtered.map((r) => (
              <li key={r.id} className="rounded-2xl bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{r.full_name}</p>
                    <a href={whatsappLink(r.whatsapp)} target="_blank" rel="noopener noreferrer" className="text-sm text-brand">
                      {r.whatsapp}
                    </a>
                  </div>
                  <Badge tone={TONE[r.status]}>{RESERVATION_STATUS_LABEL[r.status]}</Badge>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <BilletPill name={r.ticket_type_name} style={r.ticket_style} />
                  <span className="text-sm font-semibold text-ink">{amount(r)}</span>
                </div>
                <p className="mt-2 text-xs text-ink-soft">
                  {r.ticket_number} · {r.places} place(s) · {formatShortDateTime(r.created_at)}
                  {showEvent && <><br />{r.event_title}</>}
                  {r.updated_by && <><br />Statut changé par {names[r.updated_by] ?? "un admin"}</>}
                </p>
                <div className="mt-3">{actions(r)}</div>
              </li>
            ))}
          </ul>

          {/* Desktop : tableau */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nom</th>
                  <th className="px-3 py-3 font-semibold">WhatsApp / Tél.</th>
                  {showEvent && <th className="px-3 py-3 font-semibold">Événement</th>}
                  <th className="px-3 py-3 font-semibold">Billet</th>
                  <th className="px-3 py-3 font-semibold">Places</th>
                  <th className="px-3 py-3 font-semibold">Montant</th>
                  <th className="px-3 py-3 font-semibold">N° billet</th>
                  <th className="px-3 py-3 font-semibold">Réservé le</th>
                  <th className="px-3 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r.id} className={i % 2 === 0 ? "bg-surface" : ""}>
                    <td className="px-5 py-3 font-semibold text-ink">{r.full_name}</td>
                    <td className="px-3 py-3">
                      <a href={whatsappLink(r.whatsapp)} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                        {r.whatsapp}
                      </a>
                    </td>
                    {showEvent && <td className="max-w-48 truncate px-3 py-3 text-ink-soft">{r.event_title}</td>}
                    <td className="px-3 py-3"><BilletPill name={r.ticket_type_name} style={r.ticket_style} /></td>
                    <td className="px-3 py-3">{r.places}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold">{amount(r)}</td>
                    <td className="px-3 py-3 font-mono text-xs">{r.ticket_number}</td>
                    <td className="px-3 py-3 text-ink-soft">{formatShortDateTime(r.created_at)}</td>
                    <td className="px-3 py-3">
                      <Badge tone={TONE[r.status]}>{RESERVATION_STATUS_LABEL[r.status]}</Badge>
                      {r.updated_by && <span className="mt-1 block text-[11px] text-ink-soft">par {names[r.updated_by] ?? "un admin"}</span>}
                    </td>
                    <td className="px-5 py-3">{actions(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
