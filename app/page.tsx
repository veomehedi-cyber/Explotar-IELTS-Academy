import HomeSections from "@/components/home";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { buildMetadata, organizationSchema } from "@/lib/seo";
import { site } from "@/lib/site";
import { getHomeBatches, getOfflineCourses } from "@/lib/content/courses";
import { getHomeBatchSection } from "@/lib/content/settings";
import { getFeaturedStories, getReviews } from "@/lib/content/success-stories";
import { getTestimonials } from "@/lib/content/testimonials";

// Static page, rebuilt in the background at most every 5 minutes (ISR).
export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Explotar IELTS Academy | Best IELTS Coaching in Sreemangal, Moulvibazar & Sylhet",
  absoluteTitle: true,
  description:
    "Join Explotar IELTS Academy for IELTS & Spoken English in Sreemangal, Moulvibazar (Sylhet) or online. Expert teachers, small batches, free IELTS mock tests and a band score calculator. Admission open.",
  path: "/",
  keywords: ["best IELTS coaching in Sreemangal", "IELTS center Moulvibazar", "IELTS coaching near me", "online IELTS course Bangladesh"],
});

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: site.name,
  url: site.url,
  inLanguage: ["en", "bn"],
  publisher: { "@id": `${site.url}/#organization` },
};

export default async function Home() {
  const [stories, offlineCourses, reviews, videos, batches, batchSection] = await Promise.all([
    getFeaturedStories(3),
    getOfflineCourses(),
    getReviews(12),
    getTestimonials({ featuredOnly: true, kind: "video" }),
    getHomeBatches(3),
    getHomeBatchSection(),
  ]);
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema} />
      <HomeSections stories={stories} offlineCourses={offlineCourses} reviews={reviews.items} rating={reviews.average} videos={videos} batches={batches} batchSection={batchSection} />
    </>
  );
}
