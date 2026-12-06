import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/lib/actions/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin : NAIGRASE", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  const email = (data.claims.email as string | undefined) ?? "";

  if (!isAdmin) {
    return (
      <main className="grid min-h-dvh place-items-center bg-surface px-4">
        <div className="max-w-sm rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
          <Logo className="mx-auto h-10" />
          <h1 className="mt-6 font-display text-xl font-bold text-ink">Accès non autorisé</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Le compte {email} n&apos;est pas administrateur. Ajoute-le dans la table <code>admins</code> (voir README).
          </p>
          <form action={signOut} className="mt-6">
            <Button variant="outline">Se déconnecter</Button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      <AdminNav email={email} signOut={signOut} />
      <main className="min-w-0 flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
