"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { pushPendingNotifications } from "@/lib/push";
import { errorMessage, requireAdmin } from "./guard";
import type { ActionResult } from "@/lib/types";

function tempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const part = () => Array.from({ length: 4 }, () => chars[randomInt(chars.length)]).join("");
  return `${part()}-${part()}-${part()}`;
}

/** Crée un administrateur avec un mot de passe provisoire (à changer à la 1re connexion). */
export async function createAdmin(input: { email: string; display_name: string }): Promise<ActionResult<{ password: string }>> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    const email = input.email.trim().toLowerCase();
    const name = input.display_name.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Email invalide." };
    if (!name) return { ok: false, error: "Indique le prénom ou le nom de l'admin." };

    const db = createServiceClient();
    if (!db) return { ok: false, error: "La clé SUPABASE_SERVICE_ROLE_KEY n'est pas configurée sur le serveur." };

    const password = tempPassword();
    const { data, error } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: name },
    });
    if (error) {
      return { ok: false, error: /already/i.test(error.message) ? "Un compte existe déjà avec cet email." : error.message };
    }
    const { error: insErr } = await db.from("admins").insert({
      user_id: data.user.id,
      email,
      display_name: name,
      must_change_password: true,
      created_by: me?.claims?.sub ?? null,
    });
    if (insErr) {
      await db.auth.admin.deleteUser(data.user.id);
      throw insErr;
    }
    revalidatePath("/admin/equipe");
    after(pushPendingNotifications);
    return { ok: true, data: { password } };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/** Génère un nouveau mot de passe provisoire pour un autre admin. */
export async function resetAdminPassword(userId: string): Promise<ActionResult<{ password: string }>> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    if (me?.claims?.sub === userId) return { ok: false, error: "Change ton propre mot de passe depuis ton profil." };
    const db = createServiceClient();
    if (!db) return { ok: false, error: "La clé SUPABASE_SERVICE_ROLE_KEY n'est pas configurée sur le serveur." };
    const password = tempPassword();
    const { error } = await db.auth.admin.updateUserById(userId, { password });
    if (error) throw error;
    await db.from("admins").update({ must_change_password: true }).eq("user_id", userId);
    revalidatePath("/admin/equipe");
    return { ok: true, data: { password } };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function removeAdmin(userId: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    if (me?.claims?.sub === userId) return { ok: false, error: "Tu ne peux pas retirer ton propre accès." };
    const db = createServiceClient();
    if (!db) return { ok: false, error: "La clé SUPABASE_SERVICE_ROLE_KEY n'est pas configurée sur le serveur." };
    const { error } = await db.from("admins").delete().eq("user_id", userId);
    if (error) throw error;
    await db.auth.admin.deleteUser(userId);
    revalidatePath("/admin/equipe");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/* ------------------------------- Mon profil ------------------------------- */

export async function updateMyProfile(input: { display_name: string; avatar_url: string | null }): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    const name = input.display_name.trim();
    if (!name) return { ok: false, error: "Indique ton prénom." };
    const { error } = await supabase
      .from("admins")
      .update({ display_name: name, avatar_url: input.avatar_url || null })
      .eq("user_id", me!.claims.sub);
    if (error) throw error;
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/** Change le mot de passe de l'admin connecté (et lève l'obligation de 1re connexion). */
export async function changeMyPassword(password: string, confirm: string): Promise<ActionResult> {
  try {
    if (password.length < 8) return { ok: false, error: "8 caractères minimum." };
    if (password !== confirm) return { ok: false, error: "Les deux mots de passe ne correspondent pas." };
    const supabase = await createClient();
    const { data: me } = await supabase.auth.getClaims();
    if (!me?.claims?.sub) return { ok: false, error: "Session expirée, reconnecte-toi." };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, error: /same|different/i.test(error.message) ? "Choisis un mot de passe différent du provisoire." : error.message };
    await supabase.from("admins").update({ must_change_password: false }).eq("user_id", me.claims.sub);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

/* ------------------------------ Notifications ----------------------------- */

export async function savePushSubscription(sub: { endpoint: string; keys: { p256dh: string; auth: string } }, userAgent: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    const { error } = await supabase.from("push_subscriptions").upsert(
      { admin_id: me!.claims.sub, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, user_agent: userAgent.slice(0, 200) },
      { onConflict: "endpoint" },
    );
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function deletePushSubscription(endpoint: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: me } = await supabase.auth.getClaims();
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("admin_id", me!.claims.sub).is("read_at", null);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: errorMessage(e) };
  }
}
