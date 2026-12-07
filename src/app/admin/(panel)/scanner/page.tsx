import { PageHeader } from "@/components/admin/PageHeader";
import { QrScanner } from "@/components/admin/QrScanner";

export default function ScannerPage() {
  return (
    <>
      <PageHeader title="Scanner les billets" description="Vérifie un QR code ou un numéro de billet pour valider l'entrée le jour J." />
      <QrScanner />
    </>
  );
}
