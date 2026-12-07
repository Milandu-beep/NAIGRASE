"use client";

import { useState } from "react";
import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";
import { EventPoster } from "@/components/site/EventPoster";
import { EventStatusBadges } from "./EventStatusBadges";
import { categoryLabel, cn, formatShortDateTime, isPast } from "@/lib/utils";
import type { AdminEvent } from "@/lib/admin-data";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { CalendarPlus, Plus } from "lucide-react";

type Filter = "upcoming" | "drafts" | "past" | "all";

export function EventsAdminList({ events }: { events: AdminEvent[] }) {
  const [filter, setFilter] = useState<Filter>("upcoming");

  if (events.length === 0) {
    return (
      <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand"><CalendarPlus className="size-7" aria-hidden /></span>
        <p className="mt-3 font-display text-xl font-bold text-ink">Aucune activité pour l&apos;instant</p>
        <p className="mt-1 text-ink-soft">Crée ta première nouveauté : ça prend moins d&apos;une minute.</p>
        <LinkButton href="/admin/evenements/nouveau" variant="accent" className="mt-6">
          <Plus className="size-4" aria-hidden /> Nouvelle activité
        </LinkButton>
      </div>
    );
  }

  const list = events
    .filter((e) =>
      filter === "all" ? true : filter === "drafts" ? e.status === "draft" : filter === "past" ? isPast(e.starts_at) : !isPast(e.starts_at),
    )
    .sort((a, b) => (filter === "past" ? b.starts_at.localeCompare(a.starts_at) : a.starts_at.localeCompare(b.starts_at)));

  const tabs: { id: Filter; label: string }[] = [
    { id: "upcoming", label: "À venir" },
    { id: "drafts", label: "Brouillons" },
    { id: "past", label: "Passées" },
    { id: "all", label: "Toutes" },
  ];

  return (
    <>
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-soft sm:inline-flex">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
              filter === t.id ? "bg-brand text-white" : "text-ink-soft hover:text-brand",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-3xl bg-white p-8 text-center text-ink-soft shadow-soft">Rien ici pour le moment.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => {
            const pct = e.max_places ? Math.min(100, Math.round((e.reserved_places / e.max_places) * 100)) : null;
            return (
              <Link
                key={e.id}
                href={`/admin/evenements/${e.id}`}
                className={cn(
                  "group flex gap-4 rounded-3xl bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift",
                  isPast(e.starts_at) && "opacity-70",
                )}
              >
                <div className="aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-2xl">
                  <EventPoster src={e.poster_url} title="" className="text-xs" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-xs font-bold text-accent-600">
                    <CategoryIcon category={e.category} /> {categoryLabel(e.category)}
                  </p>
                  <p className="mt-0.5 line-clamp-2 font-display font-bold text-ink group-hover:text-brand">{e.title}</p>
                  <p className="text-xs text-ink-soft">{formatShortDateTime(e.starts_at)}</p>
                  <div className="mt-2">
                    <EventStatusBadges event={e} />
                  </div>
                  {e.requires_reservation && (
                    <div className="mt-auto pt-3">
                      <p className="text-xs font-semibold text-ink-soft">
                        {e.reserved_places} réservée(s){e.max_places ? ` / ${e.max_places}` : ""}
                      </p>
                      {pct !== null && (
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
