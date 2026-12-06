import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Retourne un client Supabase si l'utilisateur connecté est admin, sinon lève une erreur. */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) throw new Error("Non connecté.");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Accès réservé aux administrateurs.");
  return supabase;
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Une erreur est survenue.";
}
