import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Founder } from "@/lib/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function FounderAvatar({ founder, className = "size-28" }: { founder: Pick<Founder, "name" | "photo_url">; className?: string }) {
  return founder.photo_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={founder.photo_url} alt={founder.name} className={`${className} rounded-full object-cover ring-4 ring-brand-50`} />
  ) : (
    <span className={`${className} grid place-items-center rounded-full bg-brand-50 font-display text-2xl font-bold text-brand ring-4 ring-white`}>
      {initials(founder.name) || "N"}
    </span>
  );
}

export function FoundersSection({ founders }: { founders: Founder[] }) {
  return (
    <section id="fondateurs" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Fondateurs"
          title="Ceux qui portent la vision"
          description="Des jeunes engagés qui ont choisi de marcher ensemble et d'ouvrir la voie aux autres."
        />

        {founders.length === 0 ? (
          <p className="mt-10 text-center text-ink-soft">Les fondateurs seront bientôt présentés ici.</p>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {founders.map((f) => (
              <Card key={f.id} className="flex flex-col items-center p-7 text-center transition hover:-translate-y-1 hover:shadow-lift">
                <FounderAvatar founder={f} />
                <h3 className="mt-5 font-display text-lg font-bold text-ink">{f.name}</h3>
                {f.role && (
                  <span className="mt-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-600">{f.role}</span>
                )}
                {f.bio && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{f.bio}</p>}
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
