import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { StructureSection } from "@/components/site/StructureSection";
import { VisionMission } from "@/components/site/VisionMission";
import { FoundersSection } from "@/components/site/FoundersSection";
import { EventsSection } from "@/components/site/EventsSection";
import { Footer } from "@/components/site/Footer";
import { getFounders, getPublishedEvents, getSiteContent } from "@/lib/data";

// Données toujours fraîches : places restantes, événements publiés, contenu admin.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, founders, events] = await Promise.all([getSiteContent(), getFounders(), getPublishedEvents()]);

  return (
    <>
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
