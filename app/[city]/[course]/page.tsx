import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail } from "@/components/courses/course-detail";
import { courseHref, getCourseDetail, getCourses } from "@/lib/content/courses";

// Rebuilt in the background at most every 5 minutes. Courses added later are generated on first visit.
export const revalidate = 300;

type Props = { params: { city: string; course: string } };

// /<city>/<course> for classroom courses, /online/<course> for online courses.
const cityOf = (city: string) => (city === "online" ? null : city);

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses
    .filter((c) => (c.category === "offline" ? !!c.city : courseHref(c).startsWith("/online/")))
    .map((c) => ({ city: c.category === "offline" ? c.city! : "online", course: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourseDetail(cityOf(params.city), params.course);
  if (!course) return {};
  return {
    title: `${course.title}${course.cityLabel ? ` in ${course.cityLabel}` : ""} | Explotar IELTS Academy`,
    description: course.description,
    alternates: { canonical: courseHref(course) },
  };
}

export default async function CoursePage({ params }: Props) {
  const course = await getCourseDetail(cityOf(params.city), params.course);
  if (!course) notFound();
  return <CourseDetail course={course} />;
}
