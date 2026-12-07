import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "NAIGRASE : Naître, Grandir et Servir Ensemble";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image d'aperçu pour Google, WhatsApp, Facebook… */
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          gap: 36,
        }}
      >
        <img src={src} width={698} height={196} alt="" />
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#6A1B9A" }}>Naître, Grandir et Servir Ensemble</div>
        <div style={{ display: "flex", fontSize: 28, color: "#FF7A00", fontWeight: 600 }}>Communauté de jeunes · Activités · Réservations</div>
      </div>
    ),
    size,
  );
}
