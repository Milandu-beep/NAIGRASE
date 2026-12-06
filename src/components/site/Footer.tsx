import { Logo } from "@/components/ui/Logo";
import {
  IconFacebook, IconInstagram, IconMail, IconPhone, IconTiktok, IconWhatsapp, IconYoutube,
} from "@/components/ui/Icons";
import { whatsappLink } from "@/lib/utils";
import type { SiteContent } from "@/lib/types";

export function Footer({ content }: { content: SiteContent }) {
  const socials = [
    { href: content.facebook, label: "Facebook", icon: IconFacebook },
    { href: content.instagram, label: "Instagram", icon: IconInstagram },
    { href: content.tiktok, label: "TikTok", icon: IconTiktok },
    { href: content.youtube, label: "YouTube", icon: IconYoutube },
  ].filter((s) => s.href);

  return (
    <footer className="px-4 pb-8 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-brand px-6 py-12 text-white shadow-lift sm:px-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="inline-block rounded-2xl bg-white p-3">
              <Logo className="h-10" />
            </div>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/80">
              Naître, Grandir et Servir Ensemble. Une communauté de jeunes qui avancent ensemble.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-white/70">Contact</h3>
            <ul className="mt-4 space-y-3 text-[15px]">
              {content.contact_phone && (
                <li>
                  <a href={`tel:${content.contact_phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2.5 hover:text-accent">
                    <IconPhone /> {content.contact_phone}
                  </a>
                </li>
              )}
              {content.contact_email && (
                <li>
                  <a href={`mailto:${content.contact_email}`} className="inline-flex items-center gap-2.5 hover:text-accent">
                    <IconMail /> {content.contact_email}
                  </a>
                </li>
              )}
              {!content.contact_phone && !content.contact_email && <li className="text-white/70">Bientôt disponible</li>}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-white/70">Rejoignez-nous</h3>
            {content.whatsapp && (
              <a
                href={whatsappLink(content.whatsapp, "Bonjour NAIGRASE !")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-600"
              >
                <IconWhatsapp className="size-5" /> Écrire sur WhatsApp
              </a>
            )}
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-2.5">
                {socials.map(({ href, label, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white hover:text-brand"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="mt-12 text-center text-sm text-white/60">
          © {new Date().getFullYear()} NAIGRASE. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
