import Link from "next/link";
import { Plus } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { EventStatusBadges } from "@/components/admin/EventStatusBadges";
import { LinkButton } from "@/components/ui/Button";
import { getAdminEvents, getMyAdmin, getReservations } from "@/lib/admin-data";
import { AdminAvatar } from "@/components/admin/AdminAvatar";
import { formatPrice, formatShortDateTime, isPast } from "@/lib/utils";

export default async function DashboardPage() {
  const [events, reservations, me] = await Promise.all([getAdminEvents(), getReservations(), getMyAdmin()]);
  const firstName = (me?.display_name || me?.email?.split("@")[0] || "").split(" ")[0];
  const upcoming = events.filter((e) => !isPast(e.starts_at));
  const active = reservations.filter((r) => r.status !== "cancelled");
  const placesReserved = active.reduce((s, r) => s + r.places, 0);
  const remaining = upcoming
    .filter((e) => e.requires_reservation && e.remaining_places !== null)
    .reduce((s, e) => s + (e.remaining_places ?? 0), 0);
  const used = reservations.filter((r) => r.status === "used").length;
  const revenue = (cur: "CDF" | "USD") =>
    active.filter((r) => r.currency === cur).reduce((s, r) => s + Number(r.unit_price) * r.places, 0);
  const cdf = revenue("CDF");
  const usd = revenue("USD");

  return (
    <>
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/profil" className="group flex items-center gap-4">
          <AdminAvatar name={me?.display_name || "Admin"} url={me?.avatar_url ?? null} className="size-16 shadow-soft transition group-hover:scale-105" />
          <div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              Bonjour {firstName}
            </h1>
            <p className="text-ink-soft">Voici ce qui se passe chez NAIGRASE.</p>
          </div>
        </Link>
        <LinkButton href="/admin/evenements/nouveau" variant="accent">
          <Plus className="size-4" aria-hidden /> Nouvelle activité
        </LinkButton>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Activités"
          value={events.length}
          hint={`${events.filter((e) => e.status === "published").length} publié(s) · ${upcoming.length} à venir`}
          tone="violet"
        />
        <StatCard label="Réservations totales" value={active.length} hint={`${placesReserved} place(s) · ${used} entrée(s) validée(s)`} />
        <StatCard label="Places restantes" value={remaining} hint="Sur les activités à venir avec limite" tone="orange" />
        <StatCard
          label="Montant des billets"
          value={cdf || !usd ? formatPrice(cdf, "CDF").replace("Gratuit", "0 CDF") : formatPrice(usd, "USD")}
          hint={cdf && usd ? `+ ${formatPrice(usd, "USD")}` : "Billets payants réservés"}
        />
      </div>

      <section className="mt-8 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-ink">Prochaines activités</h2>
          <Link href="/admin/evenements" className="text-sm font-semibold text-brand hover:underline">
            Tout voir
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">Aucune activité à venir.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {upcoming
              .slice()
              .reverse()
              .map((e) => {
                const pct = e.max_places ? Math.min(100, Math.round((e.reserved_places / e.max_places) * 100)) : null;
                return (
                  <li key={e.id} className="rounded-2xl bg-surface p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <Link href={`/admin/evenements/${e.id}`} className="font-semibold text-ink hover:text-brand">
                          {e.title}
                        </Link>
                        <p className="text-sm text-ink-soft">{formatShortDateTime(e.starts_at)} · {e.location}</p>
                      </div>
                      <EventStatusBadges event={e} />
                    </div>
                    {e.requires_reservation && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs font-semibold text-ink-soft">
                          <span>{e.reserved_places} réservée(s)</span>
                          <span>{e.max_places ? `${e.remaining_places} restante(s) / ${e.max_places}` : "Places illimitées"}</span>
                        </div>
                        {pct !== null && (
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        )}
      </section>
    </>
  );
}
