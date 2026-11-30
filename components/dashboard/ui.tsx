import Link from "next/link";
import { CalendarClock, MapPin, Video } from "lucide-react";
import { fmtDate, fmtDateTime, fmtTime, type Attempt, type ClassSession, type MyCourse } from "@/lib/dashboard/data";

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-bangla text-2xl font-bold text-slate-950 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold text-slate-950">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="-my-2 inline-flex min-h-tap items-center text-sm font-semibold text-primary hover:underline">{children}</Link>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</div>;
}

export function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
        <span>{label}</span>
        <span>{p}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  completed: "bg-sky-50 text-sky-700",
  pending: "bg-amber-50 text-amber-800",
  cancelled: "bg-slate-100 text-slate-500",
  submitted: "bg-emerald-50 text-emerald-700",
  in_progress: "bg-amber-50 text-amber-800",
};

export function Badge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[status] ?? "bg-slate-100 text-slate-600"}`}>
      {label ?? status.replace("_", " ")}
    </span>
  );
}

export function CourseRow({ course }: { course: MyCourse }) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-950">{course.courseTitle}</p>
          <p className="text-sm text-slate-500">
            {course.batchName}
            {course.startsOn && ` · starts ${fmtDate(course.startsOn)}`}
          </p>
        </div>
        <Badge status={course.status} />
      </div>
      {course.status === "pending" ? (
        <p className="text-sm text-amber-800">Waiting for confirmation from the academy.</p>
      ) : (
        <ProgressBar percent={course.progress.percent} label={`${course.progress.completed} of ${course.progress.total} classes done`} />
      )}
    </div>
  );
}

export function ClassItem({ c }: { c: ClassSession }) {
  const live = new Date(c.startsAt).getTime() <= Date.now();
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-4">
      <div className="flex gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-primary">
          <CalendarClock size={18} aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-slate-950">{c.title}</p>
          <p className="text-sm text-slate-500">
            {fmtDateTime(c.startsAt)}
            {c.endsAt && ` – ${fmtTime(c.endsAt)}`}
            {c.courseTitle && ` · ${c.courseTitle}`}
          </p>
          {c.topic && <p className="mt-1 text-sm text-slate-600">{c.topic}</p>}
          {c.location && (
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-600">
              <MapPin size={14} aria-hidden /> {c.location}
            </p>
          )}
        </div>
      </div>
      {c.meetingUrl && (
        <a
          href={c.meetingUrl}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex min-h-tap items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${live ? "bg-primary text-white" : "border border-slate-300 text-slate-700"}`}
        >
          <Video size={15} aria-hidden /> {live ? "Join now" : "Class link"}
        </a>
      )}
    </li>
  );
}

export function AttemptRow({ a }: { a: Attempt }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
      <div>
        <p className="font-semibold text-slate-950">{a.testTitle}</p>
        <p className="text-sm capitalize text-slate-500">
          {a.module && `${a.module} · `}
          {fmtDate(a.submittedAt ?? a.startedAt)}
        </p>
      </div>
      {a.status === "submitted" ? (
        <div className="text-right">
          <p className="text-lg font-bold text-primary">
            {a.score}/{a.total}
          </p>
          {a.percent != null && <p className="text-xs text-slate-500">{a.percent}%</p>}
        </div>
      ) : a.testSlug ? (
        <Link href={`/mock-test/${a.testSlug}`} className="inline-flex min-h-tap items-center rounded-full bg-amber-50 px-4 text-sm font-semibold text-amber-800 hover:bg-amber-100">
          Continue →
        </Link>
      ) : (
        <Badge status={a.status} />
      )}
    </li>
  );
}
