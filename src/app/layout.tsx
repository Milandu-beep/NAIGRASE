import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "NAIGRASE : Naître, Grandir et Servir Ensemble",
  description:
    "NAIGRASE est une communauté de jeunes qui ont décidé de ne plus marcher seuls, mais de naître, grandir et servir ensemble.",
  openGraph: {
    title: "NAIGRASE : Naître, Grandir et Servir Ensemble",
    description: "Une communauté de jeunes qui naissent, grandissent et servent ensemble.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#6A1B9A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
