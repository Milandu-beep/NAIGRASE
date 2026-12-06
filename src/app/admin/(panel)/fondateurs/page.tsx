import { PageHeader } from "@/components/admin/PageHeader";
import { FoundersManager } from "@/components/admin/FoundersManager";
import { getAdminFounders } from "@/lib/admin-data";

export default async function FoundersPage() {
  const founders = await getAdminFounders();
  return (
    <>
      <PageHeader title="Fondateurs" description="Les cartes affichées dans la section Fondateurs du site." />
      <FoundersManager founders={founders} />
    </>
  );
}
