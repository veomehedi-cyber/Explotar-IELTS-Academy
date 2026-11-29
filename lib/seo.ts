import type { Metadata } from "next";
import { site } from "./site";

type SeoInput = {
  title: string;
  description: string;
  path: string; // e.g. "/about"
  keywords?: string[];
};

// Builds the full per-page metadata: title, description, canonical URL,
// Open Graph and Twitter cards. metadataBase is set in app/layout.tsx.
export function buildMetadata({ title, description, path, keywords }: SeoInput): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
