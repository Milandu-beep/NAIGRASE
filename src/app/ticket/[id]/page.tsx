import Link from "next/link";
import { notFound } from "next/navigation";
import { TicketCard } from "@/components/site/TicketCard";
import { TicketActions } from "@/components/site/TicketActions";
import { getTicket } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon ticket : NAIGRASE", robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await getTicket(id);
  if (!ticket) notFound();

  return (
    <main className="min-h-dvh bg-surface px-4 py-10">
      <div className="mx-auto max-w-sm">
        <TicketCard ticket={ticket} />
        <TicketActions ticket={ticket} />
        <Link href="/" className="no-print mt-6 block text-center text-sm font-semibold text-brand hover:underline">
          Retour au site NAIGRASE
        </Link>
      </div>
    </main>
  );
}
