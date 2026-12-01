import type { Metadata } from "next";
import { site } from "./site";

type SeoInput = {
  title: string;
  description: string;
  path: string; // e.g. "/about"
  keywords?: string[];
  /** Use the title exactly as given (no " | Explotar IELTS Academy" suffix). */
  absoluteTitle?: boolean;
  type?: "website" | "article";
};

/** Share image used when a page has none of its own (1200x630). */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Explotar IELTS Academy, Sreemangal" };

/** Keywords every page carries: the academy, IELTS and our area. */
export const BASE_KEYWORDS = [
  "IELTS", "IELTS coaching", "IELTS preparation", "IELTS course", "IELTS mock test",
  "IELTS coaching in Sreemangal", "IELTS Moulvibazar", "IELTS coaching Sylhet", "IELTS Bangladesh",
  "Spoken English", "Explotar IELTS Academy",
];

// Builds the full per-page metadata: title, description, canonical URL,
// Open Graph and Twitter cards. metadataBase is set in app/layout.tsx.
export function buildMetadata({ title, description, path, keywords = [], absoluteTitle, type = "website" }: SeoInput): Metadata {
  const url = `${site.url}${path}`;
  const fullTitle = absoluteTitle || title.includes(site.name) ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    keywords: [...keywords, ...BASE_KEYWORDS],
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url, siteName: site.name, type, locale: "en_US", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}

/** schema.org description of the academy (school + local business), used on the home and location pages. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${site.url}/#organization`,
    name: site.name,
    alternateName: ["Explotar IELTS", "Explotar"],
    url: site.url,
    logo: `${site.url}/brand/explotar-logo.png`,
    image: `${site.url}/og.png`,
    description: "IELTS and Spoken English coaching in Sreemangal, Moulvibazar (Sylhet), with online classes across Bangladesh, free mock tests and study resources.",
    telephone: site.phoneIntl,
    email: site.email,
    priceRange: "৳৳",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Ilias Complex (3rd Floor), Guho Road",
      addressLocality: "Sreemangal",
      addressRegion: "Sylhet",
      postalCode: "3210",
      addressCountry: "BD",
    },
    geo: { "@type": "GeoCoordinates", latitude: 24.3097055, longitude: 91.7343349 },
    hasMap: "https://www.google.com/maps/place/?q=place_id:0x375175b6d72be56b:0xd1ca050d9b9bad8f",
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:00",
      closes: "20:00",
    }],
    areaServed: ["Sreemangal", "Moulvibazar", "Sylhet", "Habiganj", "Bangladesh"],
    founder: { "@type": "Person", name: "Ashadur Rahman Ahsan" },
    sameAs: site.socials.filter((s) => !s.href.includes("whatsapp.com")).map((s) => s.href),
    knowsAbout: ["IELTS", "IELTS Academic", "IELTS General Training", "Spoken English", "English grammar", "PTE"],
  };
}

export function breadcrumbSchema(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path}` })),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}
