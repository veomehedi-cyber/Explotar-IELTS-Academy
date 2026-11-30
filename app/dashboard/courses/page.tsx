import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, ClassItem, Empty, PageTitle, ProgressBar } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate, getMyCourses, getUpcomingClasses } from "@/lib/dashboard/data";

export const metadata: Metadata = { title: "My courses" };

const PAYMENT_LABEL: Record<string, string> = { unpaid: "Unpaid", partial: "Partly paid", paid: "Paid", refunded: "Refunded" };

export default async function MyCoursesPage() {
  const { supabase } = await requireUser("/dashboard/courses");
  const courses = await getMyCourses(supabase);
  const schedules = await Promise.all(
    courses.map((c) => (c.status === "active" ? getUpcomingClasses(supabase, 6, c.batchId) : Promise.resolve([])))
  );

  return (
    <>
      <PageTitle title="My courses" subtitle="Your batches, progress and class schedule." />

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
    </>
  );
}
