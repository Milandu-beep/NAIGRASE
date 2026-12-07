import { LoginForm } from "@/components/admin/LoginForm";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "Connexion admin : NAIGRASE", robots: { index: false } };

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (isSupabaseConfigured) {
    const { data } = await (await createClient()).auth.getClaims();
    if (data?.claims?.sub) redirect("/admin");
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-surface px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo className="h-12" />
        </div>
        <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">Espace administrateur</h1>
          <p className="mt-1 text-sm text-ink-soft">Connecte-toi pour gérer le site et les événements.</p>
          <LoginForm next={next ?? "/admin"} />
        </div>
      </div>
    </main>
  );
}
