import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { IconArrowRight, IconCalendar } from "@/components/ui/Icons";

export function Hero({ description }: { description: string }) {
  return (
    <section id="accueil" className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
      {/* Halo décoratif doux */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-50 blur-3xl" />
        <div className="absolute right-[8%] top-40 size-56 rounded-full bg-accent-50 blur-3xl" />
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="rounded-3xl bg-white p-4 shadow-soft sm:p-5">
          <Logo className="h-14 sm:h-16" />
        </div>

        <h1 className="mt-8 font-display text-5xl font-extrabold tracking-tight text-brand sm:text-7xl">
          NAIGRASE
        </h1>
        <p className="mt-4 font-display text-xl font-semibold text-ink sm:text-2xl">
          Naître, Grandir et <span className="text-accent">Servir</span> Ensemble
        </p>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">{description}</p>

        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a href="#structure" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
            Découvrir l&apos;activité <IconArrowRight />
          </a>
          <a href="#evenements" className={buttonClass("outline", "lg", "w-full sm:w-auto")}>
            <IconCalendar /> Voir les événements
          </a>
        </div>

        <ul className="mt-12 flex flex-wrap justify-center gap-2.5">
          {["Naître", "Grandir", "Servir", "Ensemble"].map((w, i) => (
            <li
              key={w}
              className={
                i === 3
                  ? "rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft"
                  : "rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand shadow-soft"
              }
            >
              {w}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
