"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { AdminAvatar } from "./AdminAvatar";
import { NotificationsBell } from "./NotificationsBell";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Tableau de bord", short: "Accueil", main: true, icon: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z" },
  { href: "/admin/evenements", label: "Nouveautés", short: "Nouveautés", main: true, icon: "M3 9h18M7 3v4M17 3v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" },
  { href: "/admin/reservations", label: "Réservations", short: "Résa", main: true, icon: "M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" },
  { href: "/admin/scanner", label: "Scanner QR", short: "Scanner", main: true, icon: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10" },
  { href: "/admin/fondateurs", label: "Fondateurs", short: "Fondateurs", main: false, icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M19 14a7 7 0 0 1 3 6" },
  { href: "/admin/contenu", label: "Contenu du site", short: "Contenu", main: false, icon: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" },
  { href: "/admin/equipe", label: "Équipe admin", short: "Équipe", main: false, icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z M9 12l2 2 4-4" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export interface Me {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
}

export function AdminNav({ me, signOut }: { me: Me; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const moreActive = items.some((i) => !i.main && isActive(i.href)) || pathname.startsWith("/admin/profil");

  return (
    <>
      {/* Desktop : barre latérale */}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col bg-white p-6 shadow-soft lg:flex">
        <div className="flex items-center justify-between px-2">
          <Link href="/admin">
            <Logo className="h-9" />
          </Link>
          <NotificationsBell adminId={me.id} />
        </div>
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                isActive(it.href) ? "bg-brand text-white shadow-soft" : "text-ink-soft hover:bg-brand-50 hover:text-brand",
              )}
            >
              <Icon d={it.icon} /> {it.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/admin/profil"
          className={cn("flex items-center gap-3 rounded-3xl p-3 transition", pathname.startsWith("/admin/profil") ? "bg-brand-50" : "bg-surface hover:bg-brand-50")}
        >
          <AdminAvatar name={me.name} url={me.avatar_url} className="size-11" />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink">{me.name}</span>
            <span className="block truncate text-xs text-ink-soft">Mon profil</span>
          </span>
        </Link>
        <div className="mt-2 flex gap-2">
          <Link href="/" target="_blank" className="flex-1 rounded-full bg-surface px-3 py-2 text-center text-xs font-semibold text-brand">
            Voir le site
          </Link>
          <form action={signOut} className="flex-1">
            <button className="w-full rounded-full bg-surface px-3 py-2 text-xs font-semibold text-ink-soft hover:text-ink">Déconnexion</button>
          </form>
        </div>
      </aside>

      {/* Mobile : barre du haut */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 px-4 py-2.5 shadow-soft backdrop-blur lg:hidden">
        <Link href="/admin">
          <Logo className="h-7" />
        </Link>
        <div className="flex items-center gap-2">
          <NotificationsBell adminId={me.id} />
          <Link href="/admin/profil" aria-label="Mon profil">
            <AdminAvatar name={me.name} url={me.avatar_url} className="size-9" />
          </Link>
        </div>
      </header>

      {/* Mobile : navigation du bas */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around bg-white px-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-8px_24px_-12px_rgb(106_27_154/0.25)] lg:hidden">
        {items
          .filter((i) => i.main)
          .map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className={cn("flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold", isActive(it.href) ? "text-brand" : "text-ink-soft")}
            >
              <span className={cn("grid h-8 w-12 place-items-center rounded-full", isActive(it.href) && "bg-brand-50")}>
                <Icon d={it.icon} />
              </span>
              <span className="truncate">{it.short}</span>
            </Link>
          ))}
        <button
          onClick={() => setMore(true)}
          className={cn("flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold", moreActive ? "text-brand" : "text-ink-soft")}
        >
          <span className={cn("grid h-8 w-12 place-items-center rounded-full", moreActive && "bg-brand-50")}>
            <Icon d="M5 12h.01M12 12h.01M19 12h.01" />
          </span>
          Plus
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button aria-label="Fermer" className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[2rem] bg-white p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] shadow-lift">
            <Link href="/admin/profil" onClick={() => setMore(false)} className="flex items-center gap-3 rounded-3xl bg-surface p-3">
              <AdminAvatar name={me.name} url={me.avatar_url} className="size-12" />
              <span>
                <span className="block font-semibold text-ink">{me.name}</span>
                <span className="block text-xs text-ink-soft">{me.email}</span>
              </span>
            </Link>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {items
                .filter((i) => !i.main)
                .map((it) => (
                  <Link
                    key={it.href}
                    href={it.href}
                    onClick={() => setMore(false)}
                    className={cn("flex flex-col items-center gap-2 rounded-3xl p-4 text-xs font-semibold", isActive(it.href) ? "bg-brand text-white" : "bg-surface text-ink")}
                  >
                    <Icon d={it.icon} /> {it.short}
                  </Link>
                ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Link href="/" target="_blank" className="flex-1 rounded-full bg-brand-50 py-3 text-center text-sm font-semibold text-brand">
                Voir le site
              </Link>
              <form action={signOut} className="flex-1">
                <button className="w-full rounded-full bg-surface py-3 text-sm font-semibold text-ink-soft">Déconnexion</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
