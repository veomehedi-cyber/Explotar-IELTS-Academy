// Shared SEO for every course page: metadata plus Course, Breadcrumb and FAQ structured data.
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { courseHref, type CourseDetailData } from "@/lib/content/courses";
import { breadcrumbSchema, buildMetadata, faqSchema } from "@/lib/seo";
import { site } from "@/lib/site";

export function courseMetadata(course: CourseDetailData): Metadata {
  const where = course.cityLabel ? `in ${course.cityLabel}` : "Online";
  return buildMetadata({
    title: `${course.title} ${where} | Explotar IELTS Academy`,
    absoluteTitle: true,
    description: (course.description || `${course.title} at Explotar IELTS Academy.`).slice(0, 155),
    path: courseHref(course),
    keywords: [course.title, `${course.title} ${where}`, course.cityLabel ? `IELTS course ${course.cityLabel}` : "online IELTS course Bangladesh"],
  });
}

export function CourseSchemas({ course }: { course: CourseDetailData }) {
  const href = courseHref(course);
  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    url: `${site.url}${href}`,
    inLanguage: ["en", "bn"],
    provider: { "@type": "EducationalOrganization", "@id": `${site.url}/#organization`, name: site.name, sameAs: site.url },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: course.category === "online" ? "online" : "onsite",
      ...(course.category === "offline" ? { location: { "@type": "Place", name: site.name, address: site.address } } : {}),
    },
  };
  return (
    <>
      <JsonLd data={courseSchema} />
      <JsonLd data={breadcrumbSchema([["Home", "/"], ["Courses", "/courses"], [course.title, href]])} />
      {course.faqs.length > 0 && <JsonLd data={faqSchema(course.faqs)} />}
    </>
  );
}
