import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { CourseCard } from "@/components/courses/course-detail";
import { getCourses } from "@/lib/content/courses";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "IELTS & Spoken English Courses (Online and Sreemangal)",
  description: "All IELTS and Spoken English courses at Explotar IELTS Academy: Comprehensive, Standard, Crash and Professional IELTS, online or in class at our Sreemangal campus.",
  path: "/courses",
  keywords: ["IELTS course fee", "IELTS course Sreemangal", "online IELTS course", "Spoken English course"],
});

export default async function CoursesPage() {
  const courses = await getCourses();
  const onlineCourses = courses.filter((c) => c.category === "online");
  const offlineCourses = courses.filter((c) => c.category === "offline");
  return (
    <main className="container-page py-14">
      <header className="max-w-2xl">
        <p className="font-semibold text-primary">Learn with Explotar</p>
        <h1 className="mt-2 text-4xl font-bold">Our Courses</h1>
        <p className="mt-3 text-slate-600">Choose the learning format that suits you: online or classroom-based offline courses.</p>
      </header>
      <section id="online" className="mt-12 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-primary">Learn from anywhere</p>
            <h2 className="mt-1 text-3xl font-bold">Online Courses</h2>
          </div>
          <Link href="/online/comprehensive-ielts" className="inline-flex min-h-tap items-center font-semibold text-primary">
            Explore online options →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {onlineCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        {onlineCourses.length === 0 && <p className="mt-6 text-slate-600">Online courses will be listed here soon.</p>}
      </section>
      <section id="offline" className="mt-14 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-primary">Classroom learning</p>
            <h2 className="mt-1 text-3xl font-bold">Offline Courses</h2>
          </div>
          <Link href="/offline-batch" className="inline-flex min-h-tap items-center font-semibold text-primary">
            See classroom courses →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {offlineCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        {offlineCourses.length === 0 && <p className="mt-6 text-slate-600">Classroom courses will be listed here soon.</p>}
      </section>
    </main>
  );
}
