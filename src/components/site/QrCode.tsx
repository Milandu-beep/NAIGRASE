"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** QR code (image PNG data URL) aux couleurs de la marque. */
export function QrCode({ value, size = 180, className }: { value: string; size?: number; className?: string }) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#6A1B9A", light: "#FFFFFF" },
    }).then((url) => !cancelled && setSrc(url));
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={size} height={size} alt="QR code du ticket" className={className} />
  ) : (
    <div style={{ width: size, height: size }} className={`animate-pulse rounded-xl bg-brand-50 ${className ?? ""}`} />
  );
}
