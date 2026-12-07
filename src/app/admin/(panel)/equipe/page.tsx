import { PageHeader } from "@/components/admin/PageHeader";
import { TeamManager } from "@/components/admin/TeamManager";
import { getMyAdmin, getTeam } from "@/lib/admin-data";

export default async function TeamPage() {
  const [team, me] = await Promise.all([getTeam(), getMyAdmin()]);
  return (
    <>
      <PageHeader title="Équipe admin" description="Chaque admin a son propre accès. Les modifications sont tracées à son nom." />
      <TeamManager team={team} meId={me?.user_id ?? ""} />
    </>
  );
}
