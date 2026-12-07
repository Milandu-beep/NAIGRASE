import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { publicSiteUrl } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
});

const SITE_URL = publicSiteUrl();
const TITLE = "NAIGRASE : Naître, Grandir et Servir Ensemble";
const DESCRIPTION =
  "NAIGRASE (Naître, Grandir et Servir Ensemble) est une communauté de jeunes à Kinshasa : conférences, ateliers, échanges, moments de prière et concerts. Découvre nos activités et réserve ta place.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s : NAIGRASE" },
  description: DESCRIPTION,
  applicationName: "NAIGRASE",
  appleWebApp: { title: "NAIGRASE", capable: true, statusBarStyle: "default" },
  keywords: [
    "NAIGRASE",
    "Naigrase",
    "Naître Grandir et Servir Ensemble",
    "communauté de jeunes",
    "jeunesse chrétienne",
    "Kinshasa",
    "RDC",
    "conférence",
    "atelier",
    "moment de prière",
    "concert de louange",
    "réservation billet",
  ],
  authors: [{ name: "NAIGRASE" }],
  creator: "NAIGRASE",
  publisher: "NAIGRASE",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_CD",
    url: "/",
    siteName: "NAIGRASE",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  formatDetection: { telephone: false },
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
