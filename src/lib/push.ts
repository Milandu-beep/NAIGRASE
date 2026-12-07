import "server-only";
import * as webpush from "web-push";
import { createServiceClient } from "./supabase/service";

const PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const PRIVATE = process.env.VAPID_PRIVATE_KEY ?? "";
const SUBJECT = process.env.VAPID_SUBJECT ?? "mailto:contact@naigrase.org";

/**
 * Envoie en push les notifications pas encore envoyées (créées par les triggers SQL),
 * à chaque appareil abonné de l'admin destinataire. Sans clés configurées : ne fait rien.
 */
export async function pushPendingNotifications() {
  const db = createServiceClient();
  if (!db || !PUBLIC || !PRIVATE) return;
  webpush.setVapidDetails(SUBJECT, PUBLIC, PRIVATE);

  const { data: pending } = await db
    .from("notifications")
    .select("id, admin_id, title, body, link, type")
    .is("pushed_at", null)
    .gt("created_at", new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .order("created_at")
    .limit(100);
  if (!pending?.length) return;

  const adminIds = [...new Set(pending.map((n) => n.admin_id))];
  const { data: subs } = await db.from("push_subscriptions").select("*").in("admin_id", adminIds);

  // Marque d'abord comme envoyées (évite les doublons si deux requêtes tournent en même temps).
  await db.from("notifications").update({ pushed_at: new Date().toISOString() }).in("id", pending.map((n) => n.id));

  const dead: string[] = [];
  await Promise.all(
    pending.flatMap((n) =>
      (subs ?? [])
        .filter((s) => s.admin_id === n.admin_id)
        .map((s) =>
          webpush
            .sendNotification(
              { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
              JSON.stringify({ title: n.title, body: n.body, url: n.link ?? "/admin", tag: n.type }),
              { TTL: 3600 },
            )
            .catch((e: { statusCode?: number }) => {
              if (e?.statusCode === 404 || e?.statusCode === 410) dead.push(s.id);
            }),
        ),
    ),
  );
  if (dead.length) await db.from("push_subscriptions").delete().in("id", dead);
}
