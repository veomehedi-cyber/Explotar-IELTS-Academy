import type { Metadata } from "next";
import { Anek_Bangla, Tiro_Bangla, Martian_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const display = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--f-display", display: "swap" });
const body = Tiro_Bangla({ subsets: ["bengali", "latin"], weight: "400", variable: "--f-body", display: "swap" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "বগুড়া পলিটেকনিক ইনস্টিটিউট", template: "%s · বগুড়া পলিটেকনিক ইনস্টিটিউট" },
  description: "বগুড়া পলিটেকনিক ইনস্টিটিউট: নোটিশ, ভর্তি, টেকনোলজি, মিডটার্ম সিলেবাস ও রেজাল্ট, শিক্ষক তালিকা এবং ক্যারিয়ার গাইডলাইন।",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
