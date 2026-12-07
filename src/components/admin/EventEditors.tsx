"use client";

import { useState } from "react";
import { ChoiceCard } from "@/components/ui/ChoiceCard";
import { Input, Textarea } from "@/components/ui/Field";
import { Stepper } from "@/components/site/ReservationModal";
import { ImageUpload } from "./ImageUpload";
import { CATEGORIES, TICKET_STYLES, TIMEZONE, cn, fromInputDateTime } from "@/lib/utils";
import { extractPosterColor } from "@/lib/poster-color";
import { BilletCard } from "@/components/site/BilletCard";
import type { Ticket as TicketData } from "@/lib/types";
import { TIER_PRESETS, newKey, type EventDraft, type TierDraft } from "./event-draft";
import { CalendarDays, CreditCard, DoorOpen, FileText, Gift, Image as ImageIcon, MapPin, Palette, Plus, Ticket, X } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

type Patch = (p: Partial<EventDraft>) => void;

/* ---------------------------- Type d'activité ---------------------------- */

export function CategoryPicker({ value, onChange }: { value: EventDraft["category"]; onChange: (v: EventDraft["category"]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {CATEGORIES.map((c) => (
        <ChoiceCard
          key={c.value}
          selected={value === c.value}
          onClick={() => onChange(c.value)}
          icon={<CategoryIcon category={c.value} className="size-6" />}
          title={c.label}
          description={c.hint}
        />
      ))}
    </div>
  );
}

/* ------------------------------ Participation ----------------------------- */

export function ParticipationPicker({ draft, patch }: { draft: EventDraft; patch: Patch }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <ChoiceCard
        selected={!draft.requires_reservation}
        onClick={() => patch({ requires_reservation: false })}
        icon={<DoorOpen className="size-6" />}
        title="Activité simple"
        description="On vient librement. Pas de réservation, juste « Voir les détails » sur le site."
      />
      <ChoiceCard
        selected={draft.requires_reservation}
        onClick={() => patch({ requires_reservation: true })}
        icon={<Ticket className="size-6" />}
        title="Avec réservation"
        description="Les visiteurs réservent et reçoivent un billet avec QR code."
        tone="orange"
      />
    </div>
  );
}

/* ------------------------------ Billets & prix ----------------------------- */

export function PricingEditor({ draft, patch }: { draft: EventDraft; patch: Patch }) {
  const setTier = (key: string, p: Partial<TierDraft>) =>
    patch({ tiers: draft.tiers.map((t) => (t.key === key ? { ...t, ...p } : t)) });
  const removeTier = (key: string) => patch({ tiers: draft.tiers.filter((t) => t.key !== key) });
  const addTier = (preset: keyof typeof TIER_PRESETS | "autre") =>
    patch({
      tiers: [
        ...draft.tiers,
        preset === "autre"
          ? { key: newKey(), ...TIER_PRESETS.standard, name: "Nouveau billet" }
          : { key: newKey(), ...TIER_PRESETS[preset], currency: draft.tiers[0]?.currency ?? TIER_PRESETS[preset].currency },
      ],
    });
  const has = (name: string) => draft.tiers.some((t) => t.name.toLowerCase() === name.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <ChoiceCard selected={!draft.is_paid} onClick={() => patch({ is_paid: false })} icon={<Gift className="size-6" />} title="Gratuit" description="Billet sans paiement" />
        <ChoiceCard selected={draft.is_paid} onClick={() => patch({ is_paid: true })} icon={<CreditCard className="size-6" />} title="Payant" description="Montant en CDF ou USD" tone="orange" />
      </div>

      <div>
        <p className="font-display font-bold text-ink">Catégories de billets</p>
        <p className="text-sm text-ink-soft">
          Une seule catégorie suffit. Ajoute VIP, VVIP… si tu veux distinguer les participants : le billet généré aura un design différent.
        </p>
        <div className="mt-4 space-y-3">
          {draft.tiers.map((t, i) => (
            <TierCard
              key={t.key}
              tier={t}
              paid={draft.is_paid}
              canRemove={draft.tiers.length > 1}
              first={i === 0}
              onChange={(p) => setTier(t.key, p)}
              onRemove={() => removeTier(t.key)}
            />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {!has("Standard") && <AddChip onClick={() => addTier("standard")}><Plus className="size-3.5" aria-hidden /> Standard</AddChip>}
          {!has("VIP") && <AddChip onClick={() => addTier("vip")}><Plus className="size-3.5" aria-hidden /> VIP</AddChip>}
          {!has("VVIP") && <AddChip onClick={() => addTier("vvip")}><Plus className="size-3.5" aria-hidden /> VVIP</AddChip>}
          <AddChip onClick={() => addTier("autre")}><Plus className="size-3.5" aria-hidden /> Autre catégorie</AddChip>
        </div>
      </div>

      <div className="rounded-3xl bg-surface p-4">
        <CapacityControl
          label="Capacité totale de la salle"
          value={draft.max_places}
          onChange={(v) => patch({ max_places: v })}
        />
      </div>
    </div>
  );
}

function AddChip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white">
      {children}
    </button>
  );
}

function TierCard({
  tier,
  paid,
  canRemove,
  onChange,
  onRemove,
}: {
  tier: TierDraft;
  paid: boolean;
  canRemove: boolean;
  first: boolean;
  onChange: (p: Partial<TierDraft>) => void;
  onRemove: () => void;
}) {
  const [benefit, setBenefit] = useState("");
  const premium = tier.style !== "standard";
  const addBenefit = () => {
    const b = benefit.trim();
    if (b && !tier.benefits.includes(b)) onChange({ benefits: [...tier.benefits, b] });
    setBenefit("");
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl p-5",
        tier.style === "standard" && "bg-white shadow-soft ring-1 ring-line",
        tier.style === "vip" && "bg-brand text-white shadow-lift",
        tier.style === "vvip" && "bg-[radial-gradient(120%_90%_at_100%_0%,#ff7a00_0%,#6a1b9a_45%,#3c0d5a_100%)] text-white shadow-lift",
      )}
    >
      <div className="flex items-start gap-3">
        <input
          value={tier.name}
          onChange={(e) => onChange({ name: e.target.value })}
          aria-label="Nom du billet"
          className={cn(
            "min-w-0 flex-1 rounded-xl bg-transparent px-2 py-1 font-display text-xl font-extrabold uppercase tracking-wide outline-none transition focus:bg-white/15",
            !premium && "text-brand focus:bg-brand-50",
          )}
        />
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", premium ? "bg-white/15 hover:bg-white/25" : "bg-surface text-ink-soft hover:text-ink")}
          >
            Retirer
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {paid && (
          <div>
            <p className={cn("mb-1.5 text-xs font-bold uppercase tracking-wider", premium ? "text-white/70" : "text-ink-soft")}>Montant</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                inputMode="decimal"
                value={tier.price || ""}
                placeholder="0"
                onChange={(e) => onChange({ price: Number(e.target.value) })}
                className={cn(
                  "h-12 w-full min-w-0 rounded-2xl px-4 font-display text-xl font-bold outline-none",
                  premium ? "bg-white/15 text-white placeholder:text-white/50 focus:bg-white/25" : "bg-surface text-ink focus:bg-brand-50",
                )}
              />
              <div className={cn("flex shrink-0 rounded-full p-1", premium ? "bg-white/15" : "bg-surface")}>
                {(["CDF", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ currency: c })}
                    className={cn(
                      "rounded-full px-3 py-2 text-xs font-bold transition",
                      tier.currency === c ? "bg-accent text-white" : premium ? "text-white/80" : "text-ink-soft",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <div>
          <p className={cn("mb-1.5 text-xs font-bold uppercase tracking-wider", premium ? "text-white/70" : "text-ink-soft")}>Nombre de billets</p>
          <CapacityControl value={tier.max_places} onChange={(v) => onChange({ max_places: v })} dark={premium} />
        </div>
      </div>

      <div className="mt-4">
        <p className={cn("mb-1.5 text-xs font-bold uppercase tracking-wider", premium ? "text-white/70" : "text-ink-soft")}>Avantages</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {tier.benefits.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => onChange({ benefits: tier.benefits.filter((x) => x !== b) })}
              className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", premium ? "bg-white/15" : "bg-brand-50 text-brand")}
              title="Retirer"
            >
              {b} <X className="inline size-3.5 opacity-60" aria-hidden />
            </button>
          ))}
          <input
            value={benefit}
            onChange={(e) => setBenefit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addBenefit();
              }
            }}
            onBlur={addBenefit}
            placeholder="+ Ajouter un avantage"
            className={cn(
              "h-8 min-w-40 flex-1 rounded-full px-3 text-xs outline-none",
              premium ? "bg-white/10 text-white placeholder:text-white/60" : "bg-surface placeholder:text-ink-soft",
            )}
          />
        </div>
      </div>

      <div className="mt-4">
        <p className={cn("mb-1.5 text-xs font-bold uppercase tracking-wider", premium ? "text-white/70" : "text-ink-soft")}>Design du billet</p>
        <div className="flex flex-wrap gap-2">
          {TICKET_STYLES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => onChange({ style: s.value })}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition",
                tier.style === s.value ? "bg-accent text-white" : premium ? "bg-white/15 text-white" : "bg-surface text-ink-soft",
              )}
            >
              <span
                className={cn(
                  "size-3.5 rounded-full ring-2 ring-white",
                  s.value === "standard" && "bg-white",
                  s.value === "vip" && "bg-brand",
                  s.value === "vvip" && "bg-[linear-gradient(135deg,#ff7a00,#6a1b9a)]",
                )}
              />
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Choix « Illimité » ou un nombre (avec stepper). */
export function CapacityControl({
  label,
  value,
  onChange,
  dark,
}: {
  label?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  dark?: boolean;
}) {
  const limited = value !== null;
  return (
    <div>
      {label && <p className="mb-2 text-sm font-semibold text-ink">{label}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <div className={cn("flex rounded-full p-1", dark ? "bg-white/15" : "bg-white shadow-soft")}>
          <button
            type="button"
            onClick={() => onChange(null)}
            className={cn("rounded-full px-3.5 py-2 text-xs font-bold", !limited ? "bg-brand text-white" : dark ? "text-white/80" : "text-ink-soft")}
          >
            Illimité
          </button>
          <button
            type="button"
            onClick={() => onChange(value ?? 50)}
            className={cn("rounded-full px-3.5 py-2 text-xs font-bold", limited ? "bg-brand text-white" : dark ? "text-white/80" : "text-ink-soft")}
          >
            Limité
          </button>
        </div>
        {limited && (
          <div className="flex items-center gap-2">
            <Stepper value={value} min={1} max={100000} onChange={onChange} size="sm" />
            <input
              type="number"
              min={1}
              value={value}
              onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Nombre"
              className={cn("h-9 w-20 rounded-full px-3 text-center text-sm font-bold outline-none", dark ? "bg-white/15 text-white" : "bg-surface text-ink")}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- Informations ------------------------------ */

export function InfoEditor({ draft, patch }: { draft: EventDraft; patch: Patch }) {
  return (
    <div className="space-y-4">
      <input
        value={draft.title}
        onChange={(e) => patch({ title: e.target.value })}
        placeholder="Thème / titre de l'activité"
        aria-label="Thème / titre"
        className="w-full rounded-2xl bg-surface px-4 py-4 font-display text-2xl font-bold text-ink outline-none placeholder:text-ink-soft/50 focus:bg-white focus:ring-4 focus:ring-brand/10"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"><CalendarDays className="size-4 text-brand" aria-hidden /> Date et heure <span className="font-normal text-ink-soft">({TIMEZONE.split("/")[1]})</span></span>
          <Input type="datetime-local" value={draft.starts_at} onChange={(e) => patch({ starts_at: e.target.value })} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"><MapPin className="size-4 text-brand" aria-hidden /> Lieu</span>
          <Input value={draft.location} onChange={(e) => patch({ location: e.target.value })} placeholder="Commune, salle, adresse…" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"><FileText className="size-4 text-brand" aria-hidden /> Description</span>
        <Textarea rows={5} value={draft.description} onChange={(e) => patch({ description: e.target.value })} placeholder="Programme, intervenants, infos pratiques…" />
      </label>
    </div>
  );
}

export function PosterEditor({ draft, patch }: { draft: EventDraft; patch: Patch }) {
  const [reading, setReading] = useState(false);

  async function onPoster(url: string | null) {
    patch(url ? { poster_url: url, poster_color: null } : { poster_url: null, poster_color: null, billet_theme: "naigrase" });
    if (!url) return;
    setReading(true);
    const color = await extractPosterColor(url);
    setReading(false);
    patch({ poster_color: color });
  }

  const tier = draft.tiers[0];
  const sample: TicketData = {
    id: "apercu-billet",
    ticket_number: "NAI-0000",
    full_name: "Nom du participant",
    whatsapp: "",
    places: 1,
    status: "validated",
    created_at: new Date(0).toISOString(),
    event_id: draft.id ?? "apercu",
    event_title: draft.title || "Titre de l'activité",
    event_location: draft.location || "Lieu",
    event_starts_at: draft.starts_at ? fromInputDateTime(draft.starts_at) : new Date(0).toISOString(),
    event_category: draft.category,
    ticket_type_name: tier?.name || "Standard",
    ticket_style: tier?.style ?? "standard",
    unit_price: draft.is_paid ? tier?.price ?? 0 : 0,
    currency: tier?.currency ?? "CDF",
    benefits: tier?.benefits ?? [],
    poster_url: draft.poster_url,
    billet_theme: draft.billet_theme,
    poster_color: draft.poster_color,
  };

  return (
    <div className="space-y-6">
      <ImageUpload label="" folder="posters" value={draft.poster_url} onChange={onPoster} />

      {draft.requires_reservation && (
        <div>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <Palette className="size-4 text-brand" aria-hidden /> Apparence du billet
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <ChoiceCard
              selected={draft.billet_theme === "naigrase"}
              onClick={() => patch({ billet_theme: "naigrase" })}
              icon={<Ticket className="size-6" />}
              title="Couleurs NAIGRASE"
              description="Violet et orange, selon la catégorie : Standard, VIP ou VVIP."
            />
            <ChoiceCard
              selected={draft.billet_theme === "affiche"}
              onClick={async () => {
                if (!draft.poster_url) return;
                patch({ billet_theme: "affiche" });
                if (!draft.poster_color) {
                  setReading(true);
                  const color = await extractPosterColor(draft.poster_url);
                  setReading(false);
                  if (color) patch({ poster_color: color });
                }
              }}
              icon={<ImageIcon className="size-6" />}
              title="Assorti à l'affiche"
              description={draft.poster_url ? "L'image et la couleur dominante de ton affiche." : "Ajoute d'abord une affiche pour choisir ce thème."}
              tone="orange"
              className={cn(!draft.poster_url && "pointer-events-none opacity-50")}
            />
          </div>
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Aperçu {reading && "· lecture des couleurs de l'affiche…"}
            </p>
            <div className="pointer-events-none max-w-sm select-none">
              <BilletCard ticket={sample} preview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
