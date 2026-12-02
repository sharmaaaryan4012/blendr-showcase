import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Blendr: let it DJ your playlist", template: "%s | Blendr" },
  description:
    "Add songs to a playlist and Blendr mixes them into one continuous set with real DJ moves: hook teases, call and response, build-ups and drops.",
  applicationName: "Blendr",
  authors: [{ name: "Aaryan Sharma", url: "https://saaryan.com" }],
  keywords: ["AI DJ", "auto mix playlist", "DJ mix maker", "song transitions", "mashup", "beat matching"],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Blendr",
    title: "Blendr: let it DJ your playlist",
    description: "Pick songs, put them in order, and get one continuous DJ set.",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Blendr: let it DJ your playlist", description: "Pick songs, put them in order, and get one continuous DJ set." },
};

export const viewport: Viewport = { themeColor: "#0e0e0e", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Blendr",
  url: SITE_URL,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  description:
    "Blendr plays your playlist like a DJ: drop in songs and get one continuous set with hook teases, build-ups, drops and backspins between them.",
  author: { "@type": "Person", name: "Aaryan Sharma", url: "https://saaryan.com", sameAs: ["https://github.com/sharmaaaryan4012"] },
  featureList: [
    "Mix any playlist into one continuous set",
    "DJ routines: hook tease, call and response, loop-roll build-up, drop, tape stop, echo out",
    "Beat and key matching",
    "Auto-order for keys, tempo and energy",
    "Share links and WAV download",
    "Optional minimum play time per song",
  ],
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${figtree.variable} min-h-screen bg-ink font-sans text-text antialiased`}>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
