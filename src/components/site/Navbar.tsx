"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { IconClose, IconMenu } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

const links = [
  { href: "#accueil", label: "Accueil" },
  { href: "#structure", label: "Structure" },
  { href: "#vision-mission", label: "Vision & Mission" },
  { href: "#fondateurs", label: "Fondateurs" },
  { href: "#nouveautes", label: "Nouveautés" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled || open ? "bg-white/90 shadow-soft backdrop-blur-lg" : "bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link href="#accueil" onClick={() => setOpen(false)} className="shrink-0" aria-label="NAIGRASE, accueil">
          <Logo className="h-9 sm:h-11" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-brand-50 hover:text-brand">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href="#nouveautes" className={buttonClass("accent", "sm", "hidden sm:inline-flex")}>
            Réserver
          </a>
          <button
            className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-brand-50 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-line bg-white px-4 pb-6 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3.5 text-base font-medium text-ink transition hover:bg-brand-50 hover:text-brand"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#nouveautes" onClick={() => setOpen(false)} className={buttonClass("accent", "lg", "mt-3 w-full")}>
            Réserver
          </a>
        </div>
      )}
    </header>
  );
}
