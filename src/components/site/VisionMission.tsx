import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconEye, IconTarget } from "@/components/ui/Icons";

export function VisionMission({ vision, mission }: { vision: string; mission: string }) {
  return (
    <section id="vision-mission" className="bg-surface px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Vision & Mission" title="Ce qui nous anime" />

        <div className="mt-12 grid gap-5 md:grid-cols-2 md:gap-6">
          <article className="rounded-3xl bg-brand p-7 text-white shadow-lift sm:p-10">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15">
              <IconEye />
            </span>
            <h3 className="mt-6 font-display text-sm font-bold uppercase tracking-[0.18em] text-white/80">Notre vision</h3>
            <p className="mt-4 text-lg leading-relaxed text-white sm:text-[19px]">{vision}</p>
          </article>

          <article className="rounded-3xl border border-line bg-white p-7 shadow-soft sm:p-10">
            <span className="grid size-12 place-items-center rounded-2xl bg-accent-50 text-accent">
              <IconTarget />
            </span>
            <h3 className="mt-6 font-display text-sm font-bold uppercase tracking-[0.18em] text-accent-600">Notre mission</h3>
            <p className="mt-4 text-lg leading-relaxed text-ink sm:text-[19px]">{mission}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
