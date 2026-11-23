import "./globals.css";
import { SITE_URL } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { Cinzel, Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// No production domain has been confirmed yet — set NEXT_PUBLIC_SITE_URL once the
// real domain is live. Falls back to a placeholder so this doesn't silently resolve
// canonical/OG URLs against the wrong host.
const BASE_URL = SITE_URL;
// The home page is the brand's umbrella page. Car hire searches are targeted by /car-rental-victoria-falls,
// so the home title leads with the brand instead of competing with that page for "car rental".
const DEFAULT_TITLE = "Africa Dream Adventures: Victoria Falls Tours & Car Hire";
const DEFAULT_DESCRIPTION =
  "Victoria Falls tours, Hwange and Chobe safaris, Zambezi activities and car hire from Eden Car Rental, our self-drive and chauffeur service in Zimbabwe.";
const SOCIAL_IMAGE = "/images/commons/og-victoria-falls.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Africa Dream Adventures",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Victoria Falls luxury safaris",
    "private Hwange safari tours",
    "Zambezi sunset dinner cruise",
    "Victoria Falls helicopter flight of angels",
    "Chobe day trip from Victoria Falls",
    "car hire Victoria Falls airport",
    "4x4 self drive Victoria Falls",
    "cross border car rental Victoria Falls Botswana",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: DEFAULT_TITLE,
    description:
      "Victoria Falls tours, Hwange and Chobe safaris, Zambezi activities and car hire in Zimbabwe.",
    type: "website",
    locale: "en_ZW",
    images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Victoria Falls seen from the Zimbabwe side" }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${playfair.variable} ${jakarta.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-paper text-ink">{children}</body>
    </html>
  );
}
