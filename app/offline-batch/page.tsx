import type { Metadata } from "next";
import { Suspense } from "react";
import { OfflineBatchBrowser } from "@/components/courses/offline-batch-browser";
import { getOfflineCourses } from "@/lib/content/courses";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Offline IELTS Courses | Explotar IELTS Academy",
  description: "Classroom IELTS and Spoken English courses at our Sreemangal campus.",
};

export default async function OfflineBatchPage() {
  const courses = await getOfflineCourses();
  return (
    <section className="container-page py-10 sm:py-14">
      <p className="font-semibold text-primary">Offline learning</p>
      <h1 className="mt-2 text-4xl font-bold">Offline Courses</h1>
      <p className="mt-3 text-slate-600">Classroom courses at our campus: Ilias Complex (3rd Floor), Guha Road, Sreemangal.</p>
      <Suspense fallback={null}>
        <OfflineBatchBrowser courses={courses} />
      </Suspense>
    </section>
  );
}
