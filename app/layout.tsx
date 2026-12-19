import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import { BASE_KEYWORDS, OG_IMAGE } from "@/lib/seo";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { getContactInfo } from "@/lib/content/site-content";
import { Suspense } from "react";
import { NavProgress } from "@/components/nav-progress";

// Only the weights the site actually uses are downloaded; both fonts swap in without blocking text.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const hind = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#DC143C",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Explotar IELTS Academy | IELTS Coaching in Sreemangal, Moulvibazar & Sylhet",
  description:
    "Explotar IELTS Academy: IELTS & Spoken English coaching in Sreemangal, Moulvibazar (Sylhet) and online across Bangladesh. Expert teachers, free IELTS mock tests, band score calculator and study resources.",
  keywords: BASE_KEYWORDS,
  authors: [{ name: "Explotar IELTS Academy" }],
  creator: "Explotar IELTS Academy",
  publisher: "Explotar IELTS Academy",
  category: "education",
  openGraph: { siteName: "Explotar IELTS Academy", type: "website", locale: "en_US", alternateLocale: ["bn_BD"], images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // Paste the code from Google Search Console / Bing Webmaster Tools into these env vars in Vercel.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  applicationName: "Explotar IELTS",
  appleWebApp: { capable: true, title: "Explotar IELTS", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const contact = await getContactInfo();
  return (
    <html lang="en">
      <body className={`${inter.variable} ${hind.variable} font-sans`}>
        <Suspense fallback={null}><NavProgress /></Suspense>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader contact={contact} />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileActionBar />
        <FloatingWhatsApp whatsapp={contact.whatsapp} />
      </body>
    </html>
  );
}
