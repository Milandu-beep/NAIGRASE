"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { checkInReservation, lookupReservation, type ScanResult } from "@/lib/actions/admin";
import { RESERVATION_STATUS_LABEL, formatPrice, formatShortDateTime, cn } from "@/lib/utils";

type Html5Qrcode = import("html5-qrcode").Html5Qrcode;
const READER_ID = "naigrase-qr-reader";

export function QrScanner() {
  const scanner = useRef<Html5Qrcode | null>(null);
  const lastCode = useRef<string>("");
  const [camera, setCamera] = useState<"off" | "starting" | "on">("off");
  const [manual, setManual] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const lookup = useCallback((code: string) => {
    setMessage(null);
    startTransition(async () => {
      const res = await lookupReservation(code);
      if (res.ok && res.data) setResult(res.data);
      else {
        setResult(null);
        setMessage({ tone: "error", text: res.ok ? "Introuvable." : res.error });
      }
    });
  }, []);

  const stop = useCallback(async () => {
    try {
      if (scanner.current?.isScanning) await scanner.current.stop();
      scanner.current?.clear();
    } catch {}
    scanner.current = null;
    setCamera("off");
  }, []);

  async function start() {
    setCamera("starting");
    setMessage(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const s = new Html5Qrcode(READER_ID, { verbose: false });
      scanner.current = s;
      await s.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (decoded === lastCode.current) return; // évite les doublons
          lastCode.current = decoded;
          if (navigator.vibrate) navigator.vibrate(80);
          lookup(decoded);
        },
        () => {},
      );
      setCamera("on");
    } catch {
      setCamera("off");
      setMessage({ tone: "error", text: "Impossible d'accéder à la caméra. Autorise-la ou saisis le numéro du billet." });
    }
  }

  useEffect(() => () => void stop(), [stop]);

  function validateEntry() {
    if (!result) return;
    startTransition(async () => {
      const res = await checkInReservation(result.id);
      if (res.ok) {
        setResult({ ...result, status: "used", used_at: new Date().toISOString() });
        setMessage({ tone: "ok", text: "Entrée validée ✓" });
      } else setMessage({ tone: "error", text: res.error });
    });
  }

  function next() {
    setResult(null);
    setMessage(null);
    lastCode.current = "";
  }

  const canEnter = result && (result.status === "pending" || result.status === "validated");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
        <div
          id={READER_ID}
          className={cn("overflow-hidden rounded-2xl bg-ink", camera === "off" ? "hidden" : "aspect-square")}
        />
        {camera === "off" && (
          <div className="grid aspect-square place-items-center rounded-2xl bg-brand-50 text-center">
            <div className="px-6">
              <p className="font-display text-lg font-bold text-brand">Scanner un QR code</p>
              <p className="mt-1 text-sm text-ink-soft">Utilise la caméra arrière du téléphone.</p>
              <Button className="mt-5" onClick={start}>Activer la caméra</Button>
            </div>
          </div>
        )}
        {camera !== "off" && (
          <Button variant="outline" className="mt-4 w-full" onClick={stop} loading={camera === "starting"}>
            Arrêter la caméra
          </Button>
        )}

        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (manual.trim()) lookup(manual);
          }}
        >
          <Input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="N° de billet (NGR-XXXXXX) ou ID" aria-label="Numéro de billet" />
          <Button type="submit" loading={pending && !result}>Vérifier</Button>
        </form>
      </div>

      <div className="space-y-4">
        {message && (
          <p className={cn("rounded-2xl px-4 py-3 text-sm font-semibold", message.tone === "ok" ? "bg-brand text-white" : "bg-accent-50 text-accent-600")}>
            {message.text}
          </p>
        )}
        {result ? (
          <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-mono text-sm font-bold text-brand">
                  {result.ticket_number}
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 font-sans text-[11px] uppercase tracking-wide",
                      result.ticket_style === "standard" && "bg-brand-50 text-brand",
                      result.ticket_style === "vip" && "bg-brand text-white",
                      result.ticket_style === "vvip" && "bg-accent text-white",
                    )}
                  >
                    {result.ticket_type_name}
                  </span>
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">{result.full_name}</p>
                <p className="text-sm text-ink-soft">{result.whatsapp}</p>
              </div>
              <Badge tone={result.status === "used" ? "solid" : result.status === "cancelled" ? "gray" : "orange"}>
                {RESERVATION_STATUS_LABEL[result.status]}
              </Badge>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-surface p-4 text-sm">
              <div className="col-span-2">
                <dt className="text-xs font-semibold text-ink-soft">Événement</dt>
                <dd className="font-semibold text-ink">{result.event_title}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-ink-soft">Date</dt>
                <dd className="font-semibold text-ink">{result.event_starts_at && formatShortDateTime(result.event_starts_at)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-ink-soft">Places</dt>
                <dd className="font-display text-xl font-bold text-ink">{result.places}</dd>
              </div>
              {result.unit_price > 0 && (
                <div className="col-span-2">
                  <dt className="text-xs font-semibold text-ink-soft">Montant</dt>
                  <dd className="font-semibold text-ink">
                    {formatPrice(result.unit_price * result.places, result.currency)}
                    {result.status === "pending" && <span className="ml-2 text-accent-600">· paiement non confirmé</span>}
                  </dd>
                </div>
              )}
            </dl>
            {result.status === "used" && result.used_at && (
              <p className="mt-4 text-sm font-semibold text-accent-600">Entrée déjà validée le {formatShortDateTime(result.used_at)}</p>
            )}
            {result.status === "cancelled" && <p className="mt-4 text-sm font-semibold text-accent-600">Réservation annulée : entrée refusée.</p>}
            <div className="mt-5 flex gap-2">
              {canEnter && (
                <Button size="lg" variant="accent" className="flex-1" onClick={validateEntry} loading={pending}>
                  Valider l&apos;entrée
                </Button>
              )}
              <Button size="lg" variant="outline" className={canEnter ? "" : "flex-1"} onClick={next}>
                Suivant
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-white p-8 text-center text-sm text-ink-soft shadow-soft">
            Le billet scanné s&apos;affichera ici.
          </div>
        )}
      </div>
    </div>
  );
}
