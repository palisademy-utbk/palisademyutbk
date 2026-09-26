import type { Metadata, Viewport } from "next";

import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE, SITE_URL } from "@/lib/constants";

/**
 * Metadata & SEO halaman publik (Bagian 10.17).
 */

const titleDefault = `${APP_NAME} — ${APP_TAGLINE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: titleDefault,
    template: `%s — ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: [
    "SNBT",
    "UTBK",
    "latihan soal SNBT",
    "simulasi SNBT",
    "tes potensi skolastik",
    "tes literasi",
    "penalaran umum",
    "pengetahuan kuantitatif",
    "persiapan masuk perguruan tinggi",
    APP_NAME,
  ],
  authors: [{ name: APP_NAME }],
  creator: APP_NAME,
  publisher: APP_NAME,
  category: "education",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: APP_NAME,
    title: titleDefault,
    description: APP_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: titleDefault,
    description: APP_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#6C4BF4",
};
