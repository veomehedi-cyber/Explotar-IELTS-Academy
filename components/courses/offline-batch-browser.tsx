"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CourseSummary } from "@/lib/content/courses";
import { CourseCard } from "./course-detail";

/** City filter for /offline-batch. Runs in the browser so the page itself can stay statically generated (ISR). */
export function OfflineBatchBrowser({ courses }: { courses: CourseSummary[] }) {
  const active = useSearchParams().get("city") ?? "";
  const cities = Array.from(new Map(courses.filter((c) => c.city).map((c) => [c.city!, c.cityLabel ?? c.city!])).entries());
  const visible = active ? courses.filter((c) => c.city === active) : courses;

  return (
    <>
      {cities.length > 1 && <nav className="mt-8 flex flex-wrap gap-3" aria-label="Filter by city">
        <Link className={`rounded-full px-5 py-2 ${!active ? "bg-primary text-white" : "border"}`} href="/offline-batch">
          All Cities
        </Link>
        {cities.map(([city, label]) => (
          <Link key={city} className={`rounded-full px-5 py-2 ${active === city ? "bg-primary text-white" : "border"}`} href={`/offline-batch?city=${city}`}>
            {label}
          </Link>
        ))}
      </nav>}
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
      {visible.length === 0 && <p className="mt-8 text-slate-600">No courses are listed for this city yet.</p>}
    </>
  );
}
