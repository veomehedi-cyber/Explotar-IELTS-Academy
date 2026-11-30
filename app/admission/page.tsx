import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { CounselingForm } from "@/components/forms/counseling-form";
import { courseHref, getCourses } from "@/lib/content/courses";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;
export const metadata: Metadata = buildMetadata({
  title: "IELTS Admission",
  description: "Apply for an IELTS course at Explotar IELTS Academy. Choose a batch and talk to our counselors.",
  path: "/admission",
});

export default async function AdmissionPage() {
  const courses = await getCourses();
  return (
    <>
      <PageHero eyebrow="Admission" title="Join Explotar IELTS Academy" crumb="Admission" description="Pick a course, send your details and our team will confirm your batch." />
      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <h2 className="text-xl font-bold">Available courses</h2>
          <ul className="mt-4 space-y-3">
            {courses.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4">
                <div>
                  <p className="font-semibold">{c.title}{c.cityLabel ? ` — ${c.cityLabel}` : ""}</p>
                  <p className="text-sm text-slate-500">{c.duration} · {c.price}</p>
                </div>
                <Link href={courseHref(c)} className="inline-flex min-h-tap shrink-0 items-center text-sm font-semibold text-primary">Details →</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold">Request admission</h2>
          <CounselingForm />
        </div>
      </section>
    </>
  );
}
