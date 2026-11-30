import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail } from "@/components/courses/course-detail";
import { getCourseDetail } from "@/lib/content/courses";

export const revalidate = 300;

const SLUG = "online-private-batch";

export async function generateMetadata(): Promise<Metadata> {
  const course = await getCourseDetail(null, SLUG);
  return course ? { title: `${course.title} | Explotar IELTS Academy`, description: course.description } : {};
}

export default async function OnlineCoursePage() {
  const course = await getCourseDetail(null, SLUG);
  if (!course) notFound();
  return <CourseDetail course={course} />;
}
