import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NAIGRASE : Naître, Grandir et Servir Ensemble",
    short_name: "NAIGRASE",
    description: "Communauté de jeunes : activités, nouveautés et réservations.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#6A1B9A",
    lang: "fr",
    icons: [
      { src: "/icons/site-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/site-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
