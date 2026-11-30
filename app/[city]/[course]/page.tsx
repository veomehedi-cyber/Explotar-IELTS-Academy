import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail } from "@/components/courses/course-detail";
import { getCourseDetail, getOfflineCourses } from "@/lib/content/courses";

// Rebuilt in the background at most every 5 minutes. Courses added later are generated on first visit.
export const revalidate = 300;

type Props = { params: { city: string; course: string } };

export async function generateStaticParams() {
  const courses = await getOfflineCourses();
  return courses.filter((c) => c.city).map((c) => ({ city: c.city!, course: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourseDetail(params.city, params.course);
  return course
    ? { title: `${course.title} in ${course.cityLabel} | Explotar IELTS Academy`, description: course.description }
    : {};
}

export default async function OfflineCoursePage({ params }: Props) {
  const course = await getCourseDetail(params.city, params.course);
  if (!course) notFound();
  return <CourseDetail course={course} />;
}
