"use client";

import { Bell, Flame, Megaphone, ShieldCheck, Ticket, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deletePushSubscription, markAllNotificationsRead, savePushSubscription } from "@/lib/actions/team";
import { cn, formatShortDateTime } from "@/lib/utils";

interface Notif {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

const ICON: Record<string, LucideIcon> = { reservation: Ticket, complet: Flame, publication: Megaphone, admin: ShieldCheck };
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export function NotificationsBell({ adminId }: { adminId: string }) {
  const router = useRouter();
  const [items, setItems] = useState<Notif[]>([]);
  const [open, setOpen] = useState(false);
  const [push, setPush] = useState<"unsupported" | "off" | "on" | "denied" | "busy">("off");
  const panel = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read_at).length;

  // Chargement + temps réel (isolé par admin_id grâce au RLS)
  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("notifications")
      .select("id, type, title, body, link, read_at, created_at")
      .order("created_at", { ascending: false })
      .limit(30)
      .then(({ data }) => setItems((data as Notif[]) ?? []));

    const channel = supabase
      .channel(`notifs-${adminId}-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `admin_id=eq.${adminId}` },
        (payload) => setItems((prev) => [payload.new as Notif, ...prev].slice(0, 30)),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [adminId]);

  // État des notifications push sur cet appareil
  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !VAPID) return setPush("unsupported");
      if (Notification.permission === "denied") return setPush("denied");
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.getSubscription();
      setPush(sub ? "on" : "off");
    })();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (panel.current && !panel.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  async function enablePush() {
    setPush("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setPush(permission === "denied" ? "denied" : "off");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID) });
      const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
      const res = await savePushSubscription(json, navigator.userAgent);
      setPush(res.ok ? "on" : "off");
    } catch {
      setPush("off");
    }
  }

  async function disablePush() {
    setPush("busy");
    const reg = await navigator.serviceWorker.getRegistration("/sw.js");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await deletePushSubscription(sub.endpoint);
      await sub.unsubscribe();
    }
    setPush("off");
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      markAllNotificationsRead();
      setTimeout(() => setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() }))), 1500);
    }
  }

  return (
    <div className="relative" ref={panel}>
      <button
        onClick={toggle}
        aria-label={`Notifications${unread ? ` (${unread} non lues)` : ""}`}
        className="relative grid size-10 place-items-center rounded-full bg-surface text-ink transition hover:bg-brand-50 hover:text-brand"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 max-h-[75dvh] overflow-hidden rounded-3xl bg-white shadow-lift sm:absolute sm:inset-x-auto sm:left-0 sm:top-12 sm:w-96 lg:left-auto lg:right-auto">
          <div className="flex items-center justify-between px-5 pb-2 pt-4">
            <p className="font-display text-lg font-bold text-ink">Notifications</p>
            {push === "on" && <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand">Push activé</span>}
          </div>

          {(push === "off" || push === "busy") && (
            <div className="mx-4 mb-2 rounded-2xl bg-accent-50 p-4">
              <p className="text-sm font-semibold text-ink">Recevoir les alertes sur ce téléphone ?</p>
              <p className="mt-0.5 text-xs text-ink-soft">Nouvelle réservation, activité complète, nouvel admin…</p>
              <button onClick={enablePush} disabled={push === "busy"} className="mt-3 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white disabled:opacity-60">
                {push === "busy" ? "Activation…" : "Activer les notifications push"}
              </button>
            </div>
          )}
          {push === "denied" && (
            <p className="mx-4 mb-2 rounded-2xl bg-surface p-3 text-xs text-ink-soft">
              Les notifications sont bloquées pour ce site. Autorise-les dans les réglages du navigateur.
            </p>
          )}
          {push === "unsupported" && (
            <p className="mx-4 mb-2 rounded-2xl bg-surface p-3 text-xs text-ink-soft">
              Push indisponible sur ce navigateur. Sur iPhone : ajoute l&apos;admin à l&apos;écran d&apos;accueil (Partager › Sur l&apos;écran d&apos;accueil), puis réessaie.
            </p>
          )}

          <ul className="max-h-[50dvh] overflow-y-auto px-2 pb-3">
            {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-soft">Rien de nouveau pour le moment.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => {
                    setOpen(false);
                    if (n.link) router.push(n.link);
                  }}
                  className={cn("flex w-full gap-3 rounded-2xl p-3 text-left transition hover:bg-surface", !n.read_at && "bg-brand-50/60")}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-brand shadow-soft">{(() => { const I = ICON[n.type] ?? Bell; return <I className="size-5" aria-hidden />; })()}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{n.title}</span>
                    <span className="block text-sm text-ink-soft">{n.body}</span>
                    <span className="mt-0.5 block text-[11px] text-ink-soft/80">{formatShortDateTime(n.created_at)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {push === "on" && (
            <button onClick={disablePush} className="block w-full pb-4 text-center text-xs font-semibold text-ink-soft hover:text-ink">
              Désactiver le push sur cet appareil
            </button>
          )}
        </div>
      )}
    </div>
  );
}
