import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** Vérifie que le serveur reçoit bien la session (utilisé juste après la connexion). */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isSupabaseConfigured) return NextResponse.json({ ok: false, reason: "not_configured" }, { headers });
  const all = (await cookies()).getAll();
  const hasCookie = all.some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
  if (!hasCookie) return NextResponse.json({ ok: false, reason: "no_cookie", cookies: all.length }, { headers });
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return NextResponse.json({ ok: false, reason: "invalid", detail: error?.message ?? null }, { headers });
  return NextResponse.json({ ok: true }, { headers });
}
