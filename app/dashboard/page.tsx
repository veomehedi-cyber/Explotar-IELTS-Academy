import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Pencil, Phone } from "lucide-react";
import { AttemptRow, Card, CardLink, ClassItem, CourseRow, Empty, PageTitle, Stat } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate, getAttempts, getMyCourses, getUpcomingClasses } from "@/lib/dashboard/data";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage(props: { searchParams: Promise<{ notice?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, user, profile } = await requireUser("/dashboard");
  const [courses, classes, attempts] = await Promise.all([
    getMyCourses(supabase),
    getUpcomingClasses(supabase, 5),
    getAttempts(supabase, { limit: 5, submittedOnly: true }),
  ]);

  const firstName = (profile?.full_name || user.email?.split("@")[0] || "there").split(" ")[0];
  const activeCourses = courses.filter((c) => c.status === "active");
  const avgProgress = activeCourses.length
    ? Math.round(activeCourses.reduce((sum, c) => sum + c.progress.percent, 0) / activeCourses.length)
    : 0;
  const scored = attempts.filter((a) => a.percent != null);
  const bestScore = scored.length ? Math.max(...scored.map((a) => a.percent!)) : null;
  const daysToExam = profile?.exam_date
    ? Math.ceil((new Date(`${profile.exam_date}T00:00:00+06:00`).getTime() - Date.now()) / 86_400_000)
    : null;

  return (
    <>
      {searchParams.notice === "not-admin" && (
        <p role="alert" className="mb-6 rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-900">
          That area is for administrators only.
        </p>
      )}

      <PageTitle
        title={`Hi, ${firstName} 👋`}
        subtitle="Here is where you stand today."
        action={<Link href="/mock-test" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Take a mock test</Link>}
      />

      <section aria-label="My profile" className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-rose-50 to-white p-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white" aria-hidden>
          {(profile?.full_name || user.email || "S").charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold text-slate-950">{profile?.full_name || firstName}</p>
          <p className="truncate text-sm text-slate-600">{user.email}</p>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
            {profile?.phone && <span className="inline-flex items-center gap-1"><Phone size={14} aria-hidden /> {profile.phone}</span>}
            {profile?.district && <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden /> {[profile.upazila, profile.district].filter(Boolean).join(", ")}</span>}
          </p>
        </div>
        <Link href="/dashboard/profile" className="inline-flex min-h-tap items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary">
          <Pencil size={15} aria-hidden /> Edit profile
        </Link>
      </section>

      <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Active courses" value={activeCourses.length} hint={`${courses.length} enrolment${courses.length === 1 ? "" : "s"} in total`} />
        <Stat label="Course progress" value={`${avgProgress}%`} hint="Average across active courses" />
        <Stat label="Best mock score" value={bestScore == null ? "—" : `${bestScore}%`} hint={`${attempts.length} recent test${attempts.length === 1 ? "" : "s"}`} />
        <Stat
          label={profile?.target_band ? `Target band ${Number(profile.target_band).toFixed(1)}` : "Exam date"}
          value={daysToExam == null ? "—" : daysToExam >= 0 ? `${daysToExam}d` : "Done"}
          hint={profile?.exam_date ? `Exam on ${fmtDate(profile.exam_date)}` : "Set it in your profile"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="My courses" action={<CardLink href="/dashboard/courses">View all</CardLink>}>
          {courses.length === 0 ? (
            <Empty>
              You are not enrolled in a course yet. <Link href="/courses" className="font-semibold text-primary">Browse courses</Link>
            </Empty>
          ) : (
            <div className="space-y-3">{courses.slice(0, 3).map((c) => <CourseRow key={c.enrollmentId} course={c} />)}</div>
          )}
        </Card>

        <Card title="Upcoming classes" action={<CardLink href="/dashboard/courses">Full schedule</CardLink>}>
          {classes.length === 0 ? (
            <Empty>No classes scheduled right now.</Empty>
          ) : (
            <ul className="space-y-3">{classes.map((c) => <ClassItem key={c.id} c={c} />)}</ul>
          )}
        </Card>

        <Card title="Recent mock scores" action={<CardLink href="/dashboard/mock-tests">All results</CardLink>} className="xl:col-span-2">
          {attempts.length === 0 ? (
            <Empty>
              No results yet. <Link href="/dashboard/mock-tests" className="font-semibold text-primary">Take your first mock test</Link>
            </Empty>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">{attempts.map((a) => <AttemptRow key={a.id} a={a} />)}</ul>
          )}
        </Card>
      </div>
    </>
  );
}
