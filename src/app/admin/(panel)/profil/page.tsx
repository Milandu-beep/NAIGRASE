import { redirect } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { getMyAdmin } from "@/lib/admin-data";

export default async function ProfilePage() {
  const me = await getMyAdmin();
  if (!me) redirect("/admin");
  return (
    <>
      <PageHeader title="Mon profil" description="Ta photo et ton prénom apparaissent dans l'espace admin et dans l'historique des modifications." />
      <ProfileEditor key={me.updated_at} me={me} />
    </>
  );
}
