"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { EventPoster } from "@/components/site/EventPoster";
import { CategoryPicker, InfoEditor, ParticipationPicker, PosterEditor, PricingEditor } from "./EventEditors";
import { emptyDraft, inputFromDraft, type EventDraft } from "./event-draft";
import { saveEvent } from "@/lib/actions/admin";
import { categoryLabel, cn, formatPrice, fromInputDateTime, formatDateTime } from "@/lib/utils";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { ArrowRight, Check, DoorOpen, Ticket } from "lucide-react";

type StepId = "type" | "participation" | "billets" | "infos" | "affiche" | "recap";

const STEP_TITLES: Record<StepId, { title: string; subtitle: string }> = {
  type: { title: "Quel type d'activité ?", subtitle: "Choisis ce qui décrit le mieux ta nouveauté." },
  participation: { title: "Comment participe-t-on ?", subtitle: "Une activité simple ou avec réservation de billets." },
  billets: { title: "Billets et tarifs", subtitle: "Gratuit ou payant, et les catégories de billets (Standard, VIP, VVIP…)." },
  infos: { title: "Les informations", subtitle: "Le thème, la date, le lieu et une courte description." },
  affiche: { title: "L'affiche", subtitle: "Ajoute l'affiche (recommandé) et choisis l'apparence du billet." },
  recap: { title: "Tout est prêt ?", subtitle: "Vérifie, puis publie ou garde en brouillon." },
};

export function EventWizard() {
  const router = useRouter();
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const patch = (p: Partial<EventDraft>) => setDraft((d) => ({ ...d, ...p }));

  const steps: StepId[] = draft.requires_reservation
    ? ["type", "participation", "billets", "infos", "affiche", "recap"]
    : ["type", "participation", "infos", "affiche", "recap"];
  const step = steps[Math.min(index, steps.length - 1)];

  function validate(s: StepId): string | undefined {
    if (s === "infos") {
      if (!draft.title.trim()) return "Donne un thème / titre à l'activité.";
      if (!draft.starts_at) return "Indique la date et l'heure.";
    }
    if (s === "billets") {
      if (draft.tiers.length === 0) return "Ajoute au moins une catégorie de billet.";
      if (draft.tiers.some((t) => !t.name.trim())) return "Chaque billet doit avoir un nom.";
      if (draft.is_paid && draft.tiers.some((t) => !(t.price > 0))) return "Indique un montant pour chaque billet.";
    }
  }

  function next() {
    const err = validate(step);
    if (err) return setError(err);
    setError(undefined);
    setIndex((i) => Math.min(i + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finish(status: EventDraft["status"]) {
    setError(undefined);
    startTransition(async () => {
      const res = await saveEvent(inputFromDraft({ ...draft, status }));
      if (!res.ok) return setError(res.error);
      router.push(`/admin/evenements/${res.data?.id}`);
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-3xl pb-28">
      {/* Progression en pastilles */}
      <ol className="-mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {steps.map((s, i) => (
          <li key={s} className="shrink-0">
            <button
              type="button"
              onClick={() => i < index && setIndex(i)}
              disabled={i > index}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                i === index && "bg-brand text-white shadow-soft",
                i < index && "bg-brand-50 text-brand hover:bg-brand-100",
                i > index && "bg-white text-ink-soft/60",
              )}
            >
              {i < index ? <Check className="inline size-3.5" aria-hidden /> : `${i + 1}.`}{" "}
              {STEP_TITLES[s].title.replace(" ?", "").replace("Les informations", "Infos").replace("Comment participe-t-on", "Participation").replace("Quel type d'activité", "Type").replace("Tout est prêt", "Récap").replace("Billets et tarifs", "Billets").replace("L'affiche", "Affiche")}
            </button>
          </li>
        ))}
      </ol>

      <div key={step} className="animate-[fadeIn_.25s_ease]">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{STEP_TITLES[step].title}</h1>
        <p className="mt-1 text-ink-soft">{STEP_TITLES[step].subtitle}</p>

        <div className="mt-6">
          {step === "type" && (
            <CategoryPicker
              value={draft.category}
              onChange={(category) => {
                patch({ category });
                setTimeout(() => setIndex(1), 180);
              }}
            />
          )}
          {step === "participation" && (
            <ParticipationPicker
              draft={draft}
              patch={(p) => {
                patch(p);
                setTimeout(() => setIndex(2), 180);
              }}
            />
          )}
          {step === "billets" && <PricingEditor draft={draft} patch={patch} />}
          {step === "infos" && <InfoEditor draft={draft} patch={patch} />}
          {step === "affiche" && <PosterEditor draft={draft} patch={patch} />}
          {step === "recap" && <Recap draft={draft} />}
        </div>
      </div>

      {error && <p className="mt-6 rounded-2xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600">{error}</p>}

      {/* Barre d'actions collante */}
      <div className="fixed inset-x-0 bottom-[76px] z-20 px-4 lg:bottom-6 lg:left-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-full bg-white/95 p-2 shadow-lift backdrop-blur">
          <Button variant="ghost" onClick={() => (index === 0 ? router.push("/admin/evenements") : setIndex(index - 1))}>
            {index === 0 ? "Annuler" : "Retour"}
          </Button>
          {step === "recap" ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => finish("draft")} loading={pending}>
                Brouillon
              </Button>
              <Button variant="accent" onClick={() => finish("published")} loading={pending}>
                Publier
              </Button>
            </div>
          ) : (
            <Button onClick={next}>Continuer <ArrowRight className="size-4" aria-hidden /></Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Recap({ draft }: { draft: EventDraft }) {
  const iso = draft.starts_at ? fromInputDateTime(draft.starts_at) : null;
  return (
    <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
      <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-soft">
        <EventPoster src={draft.poster_url} title={draft.title || "Sans titre"} />
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl bg-white p-5 shadow-soft">
          <p className="text-sm font-bold text-accent-600">
            <CategoryIcon category={draft.category} /> {categoryLabel(draft.category)}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{draft.title}</p>
          <p className="mt-2 text-sm text-ink-soft first-letter:uppercase">{iso ? formatDateTime(iso) : "Date à définir"}</p>
          <p className="text-sm text-ink-soft">{draft.location || "Lieu à définir"}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-soft">
          {draft.requires_reservation ? (
            <>
              <p className="font-semibold text-ink">
                <Ticket className="inline size-4 align-[-0.15em]" aria-hidden /> Avec réservation · {draft.is_paid ? "Payant" : "Gratuit"}
                {draft.max_places ? ` · ${draft.max_places} places` : " · places illimitées"}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {draft.tiers.map((t) => (
                  <li
                    key={t.key}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-sm font-bold",
                      t.style === "standard" && "bg-brand-50 text-brand",
                      t.style === "vip" && "bg-brand text-white",
                      t.style === "vvip" && "bg-accent text-white",
                    )}
                  >
                    {t.name}
                    {draft.is_paid && ` · ${formatPrice(t.price, t.currency)}`}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="font-semibold text-ink"><DoorOpen className="inline size-4 align-[-0.15em]" aria-hidden /> Activité simple, sans réservation</p>
          )}
        </div>
      </div>
    </div>
  );
}
