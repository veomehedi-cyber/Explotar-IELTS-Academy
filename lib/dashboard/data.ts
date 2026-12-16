// Data for the student dashboard. Every query runs with the signed-in user's session,
// so Row Level Security limits results to that student's own rows.
import type { SupabaseClient } from "@supabase/supabase-js";
import { courseHref } from "@/lib/content/courses";

type Db = SupabaseClient;

export type MyCourse = {
  enrollmentId: string;
  status: "pending" | "active" | "completed" | "cancelled";
  paymentStatus: "unpaid" | "partial" | "paid" | "refunded";
  batchId: string;
  batchName: string;
  startsOn: string | null;
  endsOn: string | null;
  schedule: string | null;
  courseTitle: string;
  courseHref: string | null;
  mode: "offline" | "online" | null;
  city: string | null;
  progress: { total: number; completed: number; percent: number };
};

export type ClassSession = {
  id: string;
  title: string;
  topic: string | null;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  meetingUrl: string | null;
  batchName: string;
  courseTitle: string;
};

export type Attempt = {
  id: string;
  status: "in_progress" | "submitted";
  score: number | null;
  total: number | null;
  percent: number | null;
  startedAt: string;
  submittedAt: string | null;
  testTitle: string;
  testSlug: string | null;
  module: string | null;
};

export type MockTest = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  module: string;
  durationMinutes: number;
  isPublic: boolean;
  canTake: boolean;
};

type EnrollmentRow = {
  id: string;
  status: MyCourse["status"];
  payment_status: MyCourse["paymentStatus"];
  batch_id: string;
  batches: {
    name: string;
    starts_on: string | null;
    ends_on: string | null;
    schedule: string | null;
    courses: { title: string; slug: string; mode: "offline" | "online"; city: string | null } | null;
  } | null;
};

type ProgressRow = { enrollment_id: string; total_classes: number; completed_classes: number; percent: number };

export async function getMyCourses(db: Db): Promise<MyCourse[]> {
  const [{ data: rows }, { data: progressRows }] = await Promise.all([
    db
      .from("enrollments")
      .select("id, status, payment_status, batch_id, batches(name, starts_on, ends_on, schedule, courses(title, slug, mode, city))")
      .order("created_at", { ascending: false }),
    db.from("student_course_progress").select("enrollment_id, total_classes, completed_classes, percent"),
  ]);

  const progress = new Map(((progressRows ?? []) as ProgressRow[]).map((p) => [p.enrollment_id, p]));

  return ((rows ?? []) as unknown as EnrollmentRow[]).map((r) => {
    const course = r.batches?.courses ?? null;
    const p = progress.get(r.id);
    return {
      enrollmentId: r.id,
      status: r.status,
      paymentStatus: r.payment_status,
      batchId: r.batch_id,
      batchName: r.batches?.name ?? "Batch",
      startsOn: r.batches?.starts_on ?? null,
      endsOn: r.batches?.ends_on ?? null,
      schedule: r.batches?.schedule ?? null,
      courseTitle: course?.title ?? "Course",
      courseHref: course ? courseHref({ category: course.mode, city: course.city ?? undefined, slug: course.slug }) : null,
      mode: course?.mode ?? null,
      city: course?.city ?? null,
      progress: {
        total: Number(p?.total_classes ?? 0),
        completed: Number(p?.completed_classes ?? 0),
        percent: Number(p?.percent ?? 0),
      },
    };
  });
}

type ClassRow = {
  id: string;
  title: string;
  topic: string | null;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  meeting_url: string | null;
  batches: { name: string; courses: { title: string } | null } | null;
};

/** Classes that have not finished yet, soonest first (RLS: only batches the student is enrolled in). */
export async function getUpcomingClasses(db: Db, limit = 5, batchId?: string): Promise<ClassSession[]> {
  // Include classes that started up to 3 hours ago, so a class in progress still shows with its link.
  const since = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
  let q = db
    .from("class_sessions")
    .select("id, title, topic, starts_at, ends_at, location, meeting_url, batches(name, courses(title))")
    .eq("is_cancelled", false)
    .gte("starts_at", since)
    .order("starts_at", { ascending: true })
    .limit(limit);
  if (batchId) q = q.eq("batch_id", batchId);
  const { data } = await q;
  const now = Date.now();
  return ((data ?? []) as unknown as ClassRow[])
    .filter((c) => new Date(c.ends_at ?? new Date(c.starts_at).getTime() + 2 * 60 * 60 * 1000).getTime() > now)
    .map((c) => ({
      id: c.id,
      title: c.title,
      topic: c.topic,
      startsAt: c.starts_at,
      endsAt: c.ends_at,
      location: c.location,
      meetingUrl: c.meeting_url,
      batchName: c.batches?.name ?? "",
      courseTitle: c.batches?.courses?.title ?? "",
    }));
}

type AttemptRow = {
  id: string;
  status: Attempt["status"];
  score: number | null;
  total: number | null;
  started_at: string;
  submitted_at: string | null;
  mock_tests: { title: string; slug: string; module: string } | null;
};

export async function getAttempts(db: Db, opts: { limit?: number; submittedOnly?: boolean } = {}): Promise<Attempt[]> {
  let q = db
    .from("mock_attempts")
    .select("id, status, score, total, started_at, submitted_at, mock_tests(title, slug, module)")
    .order("started_at", { ascending: false })
    .limit(opts.limit ?? 50);
  if (opts.submittedOnly) q = q.eq("status", "submitted");
  const { data } = await q;
  return ((data ?? []) as unknown as AttemptRow[]).map((a) => ({
    id: a.id,
    status: a.status,
    score: a.score,
    total: a.total,
    percent: a.score != null && a.total ? Math.round((a.score / a.total) * 100) : null,
    startedAt: a.started_at,
    submittedAt: a.submitted_at,
    testTitle: a.mock_tests?.title ?? "Mock test",
    testSlug: a.mock_tests?.slug ?? null,
    module: a.mock_tests?.module ?? null,
  }));
}

export async function getPublishedMockTests(db: Db): Promise<MockTest[]> {
  const { data } = await db
    .from("mock_tests")
    .select("id, slug, title, description, module, duration_minutes, visibility, all_approved")
    .eq("status", "published")
    .order("created_at");
  const { data: access } = await db.from("mock_test_access").select("test_id");
  // is_approved_student() is also true for admins.
  const { data: approvedRaw } = await db.rpc("is_approved_student");
  const granted = new Set((access ?? []).map((a: { test_id: string }) => a.test_id));
  const approved = Boolean(approvedRaw);
  return ((data ?? []) as { id: string; slug: string; title: string; description: string | null; module: string; duration_minutes: number; visibility: string; all_approved: boolean }[]).map(
    (t) => ({
      id: t.id, slug: t.slug, title: t.title, description: t.description, module: t.module, durationMinutes: t.duration_minutes,
      isPublic: t.visibility === "public",
      canTake: t.visibility === "public" || granted.has(t.id) || (t.all_approved && approved),
    })
  );
}

// ---------------------------------------------------------------------
// Formatting (Bangladesh time, since classes are scheduled there)
// ---------------------------------------------------------------------
const TZ = "Asia/Dhaka";

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }) : "—";

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ });

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ });
