import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { OfflineBatchBrowser } from "@/components/courses/offline-batch-browser";
import { getOfflineCourses } from "@/lib/content/courses";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Offline IELTS Coaching in Sreemangal (Classroom Courses)",
  description: "Classroom IELTS and Spoken English courses at Explotar IELTS Academy, Ilias Complex, Guho Road, Sreemangal, Moulvibazar. Small batches, expert teachers, admission open.",
  path: "/offline-batch",
  keywords: ["offline IELTS coaching Sreemangal", "IELTS classroom course Moulvibazar", "IELTS center Sylhet"],
});

export default async function OfflineBatchPage() {
  const courses = await getOfflineCourses();
  return (
    <section className="container-page py-10 sm:py-14">
      <p className="font-semibold text-primary">Offline learning</p>
      <h1 className="mt-2 text-4xl font-bold">Offline Courses</h1>
      <p className="mt-3 text-slate-600">Classroom courses at our campus: Ilias Complex (3rd Floor), Guho Road, Sreemangal.</p>
      <Suspense fallback={null}>
        <OfflineBatchBrowser courses={courses} />
      </Suspense>
    </section>
  );
}
