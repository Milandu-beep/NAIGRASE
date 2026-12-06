import { PageHeader } from "@/components/admin/PageHeader";
import { QrScanner } from "@/components/admin/QrScanner";

export default function ScannerPage() {
  return (
    <>
      <PageHeader title="Scanner les tickets" description="Vérifie un QR code ou un numéro de ticket pour valider l'entrée le jour J." />
      <QrScanner />
    </>
  );
}
