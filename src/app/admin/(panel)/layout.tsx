import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { FirstLoginPassword } from "@/components/admin/FirstLoginPassword";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/lib/actions/auth";
import { getMyAdmin } from "@/lib/admin-data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin : NAIGRASE", robots: { index: false }, manifest: "/admin.webmanifest" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/admin/login");
  const email = (data.claims.email as string | undefined) ?? "";
  const me = await getMyAdmin();

  if (!me) {
    return (
      <main className="grid min-h-dvh place-items-center bg-surface px-4">
        <div className="max-w-sm rounded-3xl bg-white p-8 text-center shadow-soft">
          <Logo className="mx-auto h-10" />
          <h1 className="mt-6 font-display text-xl font-bold text-ink">Accès non autorisé</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Le compte {email} n&apos;est pas administrateur. Demande à un admin de t&apos;ajouter depuis l&apos;onglet Équipe.
          </p>
          <form action={signOut} className="mt-6">
            <Button variant="outline">Se déconnecter</Button>
          </form>
        </div>
      </main>
    );
  }

  // 1re connexion avec un mot de passe provisoire : changement obligatoire.
  if (me.must_change_password) {
    return <FirstLoginPassword name={me.display_name || email} signOut={signOut} />;
  }

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      <AdminNav
        me={{ id: me.user_id, name: me.display_name || email.split("@")[0], email, avatar_url: me.avatar_url }}
        signOut={signOut}
      />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
