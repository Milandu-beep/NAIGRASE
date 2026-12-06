"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Tableau de bord", short: "Accueil", icon: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z" },
  { href: "/admin/evenements", label: "Événements", short: "Événements", icon: "M3 9h18M7 3v4M17 3v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" },
  { href: "/admin/reservations", label: "Réservations", short: "Résa", icon: "M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" },
  { href: "/admin/scanner", label: "Scanner QR", short: "Scanner", icon: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10" },
  { href: "/admin/fondateurs", label: "Fondateurs", short: "Fondateurs", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M19 14a7 7 0 0 1 3 6" },
  { href: "/admin/contenu", label: "Contenu du site", short: "Contenu", icon: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function AdminNav({ email, signOut }: { email: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      {/* Desktop : barre latérale */}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col bg-white p-6 shadow-soft lg:flex">
        <Link href="/admin" className="px-2">
          <Logo className="h-11" />
        </Link>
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
        <div className="rounded-2xl bg-surface p-4">
          <p className="truncate text-xs text-ink-soft">{email}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/" target="_blank" className="flex-1 rounded-full bg-white px-3 py-2 text-center text-xs font-semibold text-brand shadow-soft">
              Voir le site
            </Link>
            <form action={signOut} className="flex-1">
              <button className="w-full rounded-full bg-white px-3 py-2 text-xs font-semibold text-ink-soft shadow-soft hover:text-ink">
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile : barre du haut + navigation en bas */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 px-4 py-3 shadow-soft backdrop-blur lg:hidden">
        <Link href="/admin">
          <Logo className="h-8" />
        </Link>
        <form action={signOut}>
          <button className="rounded-full px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-brand-50">Déconnexion</button>
        </form>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around bg-white px-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-8px_24px_-12px_rgb(106_27_154/0.25)] lg:hidden">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold",
              isActive(it.href) ? "text-brand" : "text-ink-soft",
            )}
          >
            <span className={cn("grid h-8 w-12 place-items-center rounded-full", isActive(it.href) && "bg-brand-50")}>
              <Icon d={it.icon} />
            </span>
            <span className="truncate">{it.short}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
