import { PageHeader } from "@/components/admin/PageHeader";
import { ContentForm } from "@/components/admin/ContentForm";
import { getAdminContent } from "@/lib/admin-data";

export default async function ContentPage() {
  const content = await getAdminContent();
  return (
    <>
      <PageHeader title="Contenu du site" description="Textes de présentation et coordonnées affichés sur la vitrine." />
      <ContentForm content={content} />
    </>
  );
}
