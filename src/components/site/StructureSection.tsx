import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconHeart, IconSeed, IconUsers } from "@/components/ui/Icons";

const pillars = [
  { icon: IconSeed, title: "Naître", text: "Naître de nouveau et commencer une vie transformée en Christ." },
  { icon: IconUsers, title: "Grandir", text: "Grandir dans la foi, la Parole et le caractère, entourés de frères et sœurs." },
  { icon: IconHeart, title: "Servir", text: "Mettre nos dons au service de Dieu et des autres, avec amour." },
];

export function StructureSection({ text }: { text: string }) {
  return (
    <section id="structure" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="La Structure" title="C'est quoi NAIGRASE ?" />

        <Card className="mx-auto mt-10 max-w-3xl p-7 text-center sm:p-10">
          <p className="font-display text-xl font-semibold leading-relaxed text-ink sm:text-2xl">
            <span className="text-brand">« </span>
            {text}
            <span className="text-brand"> »</span>
          </p>
        </Card>

        <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {pillars.map(({ icon: Icon, title, text: t }) => (
            <Card key={title} className="p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand">
                <Icon />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{t}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
