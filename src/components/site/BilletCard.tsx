"use client";

import { LOGO_SRC } from "@/components/ui/Logo";
import { QrCode } from "./QrCode";
import { RESERVATION_STATUS_LABEL, categoryLabel, cn, formatDate, formatPrice, formatTime } from "@/lib/utils";
import type { Ticket, TicketStyle } from "@/lib/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Check, Star } from "lucide-react";

export function billetElementId(t: Pick<Ticket, "id">) {
  return `billet-${t.id}`;
}

const THEME: Record<
  TicketStyle,
  { body: string; text: string; soft: string; label: string; badge: string; qrPanel: string; chip: string; ring: string }
> = {
  standard: {
    body: "bg-white",
    text: "text-ink",
    soft: "text-ink-soft",
    label: "text-ink-soft",
    badge: "bg-brand-50 text-brand",
    qrPanel: "bg-brand-50",
    chip: "bg-brand-50 text-brand",
    ring: "ring-1 ring-line",
  },
  vip: {
    body: "bg-brand",
    text: "text-white",
    soft: "text-white/80",
    label: "text-white/60",
    badge: "bg-accent text-white",
    qrPanel: "bg-white/10",
    chip: "bg-white/15 text-white",
    ring: "ring-2 ring-accent/60",
  },
  vvip: {
    body: "bg-[radial-gradient(120%_80%_at_100%_0%,#ff7a00_0%,#6a1b9a_38%,#3c0d5a_100%)]",
    text: "text-white",
    soft: "text-white/85",
    label: "text-accent",
    badge: "bg-white text-accent-600",
    qrPanel: "bg-white/10",
    chip: "bg-accent/25 text-white",
    ring: "ring-2 ring-accent",
  },
};

/** Thème "affiche" : textes blancs sur la couleur de l'affiche. */
const POSTER_THEME: (typeof THEME)[TicketStyle] = {
  body: "",
  text: "text-white",
  soft: "text-white/85",
  label: "text-white/70",
  badge: "bg-white text-ink",
  qrPanel: "bg-black/20 backdrop-blur-sm",
  chip: "bg-white/20 text-white",
  ring: "ring-1 ring-white/10",
};

/** Billet NAIGRASE : capturé tel quel pour le téléchargement image / PDF. Design selon Standard / VIP / VVIP. */
export function BilletCard({ ticket, preview }: { ticket: Ticket; preview?: boolean }) {
  const style: TicketStyle = ticket.ticket_style ?? "standard";
  const fromPoster = ticket.billet_theme === "affiche" && Boolean(ticket.poster_url);
  const color = ticket.poster_color || "#6a1b9a";
  const t = fromPoster ? POSTER_THEME : THEME[style];
  const price = Number(ticket.unit_price ?? 0);
  const total = price * ticket.places;
  const premium = fromPoster || style !== "standard";
  const notch = "absolute top-[58%] size-7 -translate-y-1/2 rounded-full bg-white";

  return (
    <div id={preview ? undefined : billetElementId(ticket)} className="bg-white p-1">
      <div
        className={cn("relative overflow-hidden rounded-[28px] shadow-lift", t.body, t.ring)}
        style={fromPoster ? { backgroundColor: color } : undefined}
      >
        {/* Thème "affiche" : l'image de l'affiche en fond, fondue dans sa couleur dominante */}
        {fromPoster && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ticket.poster_url!} alt="" crossOrigin="anonymous" className="absolute inset-0 h-full w-full scale-110 object-cover blur-[2px]" />
            <span
              aria-hidden
              className="absolute inset-0"
              style={{ background: `linear-gradient(180deg, ${color}40 0%, ${color}b3 30%, ${color}f2 55%, ${color} 75%)` }}
            />
          </>
        )}
        {/* Décor doux (pas de lignes) */}
        {premium && !fromPoster && (
          <>
            <span aria-hidden className="absolute -right-16 -top-16 size-48 rounded-full bg-white/10" />
            <span aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-accent/15" />
          </>
        )}
        <span aria-hidden className={cn(notch, "-left-3.5", !premium && "ring-1 ring-line")} />
        <span aria-hidden className={cn(notch, "-right-3.5", !premium && "ring-1 ring-line")} />

        <div className="relative px-6 pb-6 pt-6">
          <div className="flex items-center justify-between gap-3">
            <span className={cn("rounded-2xl px-3 py-2", premium ? "bg-white" : "")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_SRC} alt="NAIGRASE" className="h-6 w-auto object-contain" />
            </span>
            <span className={cn("rounded-full px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-[0.18em]", fromPoster && style === "standard" ? "bg-white text-ink" : THEME[style].badge)}>
              {style === "vvip" ? <Star className="inline size-3.5 fill-current align-[-0.15em]" aria-hidden /> : null}{style === "vvip" ? " " : ""}
              {ticket.ticket_type_name || "Standard"}
            </span>
          </div>

          <p className={cn("mt-6 text-xs font-bold uppercase tracking-[0.2em]", t.label)}>
            <CategoryIcon category={ticket.event_category} /> {categoryLabel(ticket.event_category)}
          </p>
          <p className={cn("mt-1.5 font-display text-[26px] font-extrabold leading-tight", premium ? "text-white" : "text-brand")}>
            {ticket.event_title}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
            <Item label="Nom" value={ticket.full_name} t={t} wide big />
            <Item label="Date" value={formatDate(ticket.event_starts_at, { weekday: "short" })} t={t} capitalize />
            <Item label="Heure" value={formatTime(ticket.event_starts_at)} t={t} />
            <Item label="Lieu" value={ticket.event_location || "À confirmer"} t={t} wide />
            <Item label="Places" value={String(ticket.places)} t={t} />
            <Item label={price > 0 ? "Montant" : "Entrée"} value={price > 0 ? formatPrice(total, ticket.currency) : "Gratuite"} t={t} />
          </dl>

          {ticket.benefits?.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {ticket.benefits.map((b) => (
                <li key={b} className={cn("rounded-full px-3 py-1 text-xs font-semibold", t.chip)}>
                  <Check className="inline size-3.5 align-[-0.15em]" aria-hidden /> {b}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={cn("relative mx-4 mb-4 flex items-center gap-4 rounded-3xl p-4", t.qrPanel)}>
          <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-soft">
            <QrCode value={ticket.id} size={120} />
          </div>
          <div className="min-w-0">
            <p className={cn("text-[11px] font-bold uppercase tracking-[0.16em]", t.label)}>N° de billet</p>
            <p className={cn("whitespace-nowrap font-mono text-base font-bold tracking-[0.08em] sm:text-lg", premium ? "text-white" : "text-brand")}>{ticket.ticket_number}</p>
            <p className={cn("mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-bold", premium ? "bg-white text-brand" : "bg-white text-brand shadow-soft")}>
              {price > 0 && ticket.status === "pending" ? "Paiement à confirmer" : RESERVATION_STATUS_LABEL[ticket.status]}
            </p>
          </div>
        </div>
        <p className={cn("relative pb-5 text-center text-xs font-semibold", t.soft)}>Naître, Grandir et Servir Ensemble</p>
      </div>
    </div>
  );
}

function Item({
  label,
  value,
  t,
  wide,
  big,
  capitalize,
}: {
  label: string;
  value: string;
  t: (typeof THEME)[TicketStyle];
  wide?: boolean;
  big?: boolean;
  capitalize?: boolean;
}) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <dt className={cn("text-[11px] font-bold uppercase tracking-[0.14em]", t.label)}>{label}</dt>
      <dd className={cn("mt-0.5 font-semibold", t.text, big && "font-display text-lg font-bold", capitalize && "first-letter:uppercase")}>{value}</dd>
    </div>
  );
}
