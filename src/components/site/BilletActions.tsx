"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconDownload, IconWhatsapp } from "@/components/ui/Icons";
import { billetElementId } from "./BilletCard";
import { formatDateTime, siteUrl } from "@/lib/utils";
import type { Ticket } from "@/lib/types";

async function renderPng(ticket: Ticket) {
  const node = document.getElementById(billetElementId(ticket));
  if (!node) throw new Error("Billet introuvable");
  const { toPng } = await import("html-to-image");
  return toPng(node, { pixelRatio: 3, backgroundColor: "#FFFFFF", cacheBust: true });
}

function download(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function BilletActions({ ticket }: { ticket: Ticket }) {
  const [busy, setBusy] = useState<"png" | "pdf" | "share" | null>(null);
  const [error, setError] = useState<string>();
  const filename = `billet-${ticket.ticket_number}`;
  const ticketUrl = `${siteUrl()}/billet/${ticket.id}`;
  const message =
    `Mon billet NAIGRASE (${ticket.ticket_type_name})\n${ticket.event_title}\nDate : ${formatDateTime(ticket.event_starts_at)}\n` +
    `Lieu : ${ticket.event_location}\nN° ${ticket.ticket_number}\n${ticketUrl}`;

  async function run(kind: "png" | "pdf" | "share", fn: () => Promise<void>) {
    setBusy(kind);
    setError(undefined);
    try {
      await fn();
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setError("Impossible de générer le fichier. Fais une capture d'écran du billet.");
    } finally {
      setBusy(null);
    }
  }

  const savePng = () => run("png", async () => download(await renderPng(ticket), `${filename}.png`));

  const savePdf = () =>
    run("pdf", async () => {
      const png = await renderPng(ticket);
      const { jsPDF } = await import("jspdf");
      const img = new Image();
      img.src = png;
      await img.decode();
      const width = 100; // mm
      const height = (img.height / img.width) * width;
      const pdf = new jsPDF({ unit: "mm", format: [width + 20, height + 20] });
      pdf.addImage(png, "PNG", 10, 10, width, height);
      pdf.save(`${filename}.pdf`);
    });

  /** Sur mobile : partage l'image du billet (WhatsApp proposé). Sinon : lien wa.me avec le texte. */
  const share = () =>
    run("share", async () => {
      try {
        const png = await renderPng(ticket);
        const blob = await (await fetch(png)).blob();
        const file = new File([blob], `${filename}.png`, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], text: message });
          return;
        }
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    });

  return (
    <div className="no-print mt-5 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" onClick={savePng} loading={busy === "png"}>
          <IconDownload /> Image
        </Button>
        <Button variant="outline" onClick={savePdf} loading={busy === "pdf"}>
          <IconDownload /> PDF
        </Button>
      </div>
      <Button variant="accent" className="w-full" onClick={share} loading={busy === "share"}>
        <IconWhatsapp className="size-5" /> Envoyer sur WhatsApp
      </Button>
      {error && <p className="text-center text-sm text-accent-600">{error}</p>}
    </div>
  );
}
