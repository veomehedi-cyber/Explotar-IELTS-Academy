import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, ClassItem, Empty, PageTitle, ProgressBar } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate, getMyCourses, getUpcomingClasses } from "@/lib/dashboard/data";
import { getCourses } from "@/lib/content/courses";
import { courseHref } from "@/lib/course-href";
import { ADMISSION_STATUS } from "@/lib/content/admission";

export const metadata: Metadata = { title: "My courses" };

const PAYMENT_LABEL: Record<string, string> = { unpaid: "Unpaid", partial: "Partly paid", paid: "Paid", refunded: "Refunded" };

export default async function MyCoursesPage() {
  const { supabase } = await requireUser("/dashboard/courses");
  const [courses, allCourses, { data: applications }] = await Promise.all([
    getMyCourses(supabase),
    getCourses(),
    supabase.from("admissions").select("id, application_no, course_title, batch_name, status, created_at").order("created_at", { ascending: false }).limit(10),
  ]);
  const offline = allCourses.filter((c) => c.category === "offline");
  const online = allCourses.filter((c) => c.category === "online");
  const schedules = await Promise.all(
    courses.map((c) => (c.status === "active" ? getUpcomingClasses(supabase, 6, c.batchId) : Promise.resolve([])))
  );

  return (
    <>
      <PageTitle title="My courses" subtitle="Your active courses, and every course you can join." />
      {applications && applications.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-bold text-slate-950">My admission applications</h2>
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {applications.map((a) => {
              const [label, cls] = ADMISSION_STATUS[a.status] ?? [a.status, "bg-slate-100"];
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <span><span className="block font-semibold text-slate-900">{a.course_title}</span><span className="text-sm text-slate-500">{a.application_no}{a.batch_name ? ` · ${a.batch_name}` : ""}</span></span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${cls}`}>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <h2 className="mb-3 text-lg font-bold text-slate-950">My active courses</h2>

      {courses.length === 0 ? (
        <Empty>
          You are not enrolled in any course yet.{" "}
          <Link href="/courses" className="font-semibold text-primary">Browse courses</Link> or{" "}
          <Link href="/admission" className="font-semibold text-primary">apply for admission</Link>.
        </Empty>
      ) : (
        <div className="space-y-6">
          {courses.map((c, i) => (
            <Card key={c.enrollmentId}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    {c.mode === "online" ? "Online" : c.city ? `Offline · ${c.city}` : "Offline"}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-950">
                    {c.courseHref ? <Link href={c.courseHref} className="-my-2 inline-flex min-h-tap items-center hover:text-primary">{c.courseTitle}</Link> : c.courseTitle}
                  </h2>
                  <p className="text-sm text-slate-500">{c.batchName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge status={c.status} />
                  <Badge status={c.paymentStatus === "paid" ? "active" : "pending"} label={PAYMENT_LABEL[c.paymentStatus]} />
                </div>
              </div>

              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                <div><dt className="text-slate-500">Starts</dt><dd className="font-semibold">{fmtDate(c.startsOn)}</dd></div>
                <div><dt className="text-slate-500">Ends</dt><dd className="font-semibold">{fmtDate(c.endsOn)}</dd></div>
                <div><dt className="text-slate-500">Schedule</dt><dd className="font-semibold">{c.schedule || "Shared with the batch"}</dd></div>
              </dl>

              {c.status === "pending" ? (
                <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                  Your enrolment is waiting for confirmation. The class schedule appears here once it is active.
                </p>
              ) : (
                <>
                  <div className="mt-5">
                    <ProgressBar percent={c.progress.percent} label={`${c.progress.completed} of ${c.progress.total} classes done`} />
                  </div>
                  {c.status === "active" && (
                    <div className="mt-6">
                      <h3 className="mb-3 font-bold text-slate-950">Next classes</h3>
                      {schedules[i].length === 0 ? (
                        <Empty>No upcoming classes scheduled yet.</Empty>
                      ) : (
                        <ul className="space-y-3">{schedules[i].map((s) => <ClassItem key={s.id} c={s} />)}</ul>
                      )}
                    </div>
                  )}
                </>
              )}
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-10 text-lg font-bold text-slate-950">All courses</h2>
      {[["Offline (classroom, Sreemangal)", offline], ["Online", online]].map(([label, list]) =>
        (list as typeof allCourses).length ? (
          <div key={label as string} className="mb-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">{label as string}</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {(list as typeof allCourses).map((c) => (
                <li key={c.id}>
                  <Link href={courseHref(c)} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 hover:border-primary hover:shadow-sm">
                    <span className="font-bold text-slate-950">{c.title}</span>
                    <span className="mt-1 text-sm text-slate-500">{[c.duration, c.classCount].filter(Boolean).join(" · ") || "Details inside"}</span>
                    <span className="mt-3 text-sm font-semibold text-primary">View course →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      )}
      <Link href="/admission" className="inline-flex min-h-tap items-center rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-rose-700">Apply online for admission</Link>
    </>
  );
}
