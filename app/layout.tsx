import type { Metadata, Viewport } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://explotarielts.com"),
  title: "Explotar IELTS Academy | IELTS Coaching in Bangladesh",
  description: "IELTS preparation, courses, mock tests and free learning resources.",
  applicationName: "Explotar IELTS",
  appleWebApp: { capable: true, title: "Explotar IELTS", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${hind.variable} font-sans`}>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileActionBar />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
