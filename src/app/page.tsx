import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { StructureSection } from "@/components/site/StructureSection";
import { VisionMission } from "@/components/site/VisionMission";
import { FoundersSection } from "@/components/site/FoundersSection";
import { EventsSection } from "@/components/site/EventsSection";
import { Footer } from "@/components/site/Footer";
import { getFounders, getPublishedEvents, getSiteContent } from "@/lib/data";
import { categoryLabel, publicSiteUrl } from "@/lib/utils";
import type { PublicEvent, SiteContent } from "@/lib/types";

// Données toujours fraîches : places restantes, événements publiés, contenu admin.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, founders, events] = await Promise.all([getSiteContent(), getFounders(), getPublishedEvents()]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(content, events) }} />
      <Navbar />
      <main>
        <Hero description={content.hero_description} />
        <StructureSection text={content.cest_quoi} />
        <VisionMission vision={content.vision} mission={content.mission} />
        <FoundersSection founders={founders} />
        <EventsSection events={events} />
      </main>
      <Footer content={content} />
    </>
  );
}

/** Données structurées pour Google : organisation, site et activités publiées. */
function jsonLd(content: SiteContent, events: PublicEvent[]) {
  const url = publicSiteUrl();
  const sameAs = [content.facebook, content.instagram, content.tiktok, content.youtube].filter(
    (x): x is string => Boolean(x && /^https?:\/\/[^/]+\/.+/.test(x)),
  );
  const organization = {
    "@type": "Organization",
    "@id": `${url}/#organisation`,
    name: "NAIGRASE",
    alternateName: "Naître, Grandir et Servir Ensemble",
    url,
    logo: `${url}/logo.png`,
    description: content.hero_description,
    email: content.contact_email || undefined,
    telephone: content.contact_phone || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
  const website = {
    "@type": "WebSite",
    "@id": `${url}/#site`,
    url: `${url}/`,
    name: "NAIGRASE",
    alternateName: ["Naigrase", "NAIGRASE : Naître, Grandir et Servir Ensemble"],
    inLanguage: "fr",
    publisher: { "@id": `${url}/#organisation` },
  };
  const activities = events.map((e) => ({
    "@type": "Event",
    name: e.title,
    description: e.description || `${categoryLabel(e.category)} NAIGRASE`,
    startDate: e.starts_at,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.location || "Kinshasa", address: e.location || "Kinshasa, RDC" },
    image: e.poster_url ? [e.poster_url] : [`${url}/logo.png`],
    organizer: { "@id": `${url}/#organisation` },
    url: `${url}/#nouveautes`,
    ...(e.requires_reservation && e.ticket_types?.length
      ? {
          offers: e.ticket_types.map((t) => ({
            "@type": "Offer",
            name: t.name,
            price: Number(t.price) || 0,
            priceCurrency: t.currency,
            availability: e.reservation_open ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
            url: `${url}/#nouveautes`,
          })),
        }
      : {}),
  }));
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [website, organization, ...activities] }).replace(/</g, "\\u003c");
}
