import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "./env";

/** Rafraîchit la session Supabase. */
export async function updateSession(request: NextRequest) {
  // Chemin demandé, pour revenir à la bonne page après la connexion.
  request.headers.set("x-pathname", request.nextUrl.pathname);
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Rafraîchit le jeton si besoin. La protection des pages est faite dans le layout
  // de l'espace admin (côté serveur), qui redirige vers la connexion si besoin.
  try {
    await supabase.auth.getClaims();
  } catch {
    // On laisse le layout décider.
  }
  return response;
}
