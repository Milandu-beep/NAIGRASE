"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

/** Bouton à double clic : évite les suppressions accidentelles sans boîte de dialogue native. */
export function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = "Confirmer ?",
  size = "sm",
  loading,
}: {
  onConfirm: () => void;
  children: React.ReactNode;
  confirmLabel?: string;
  size?: "sm" | "md";
  loading?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <Button
      type="button"
      size={size}
      variant={armed ? "accent" : "danger"}
      loading={loading}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}
