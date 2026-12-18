// Courses, batches and course reviews, loaded from Supabase.
import { courseHref } from "@/lib/course-href";
import { asObjectArray, asStringArray, formatDate, load, str } from "./db";

export type CourseFAQ = { question: string; answer: string };

export type CourseFee = {
  /** Regular fee, or null for "contact us". */
  actual: number | null;
  /** Discounted fee while the offer is running, else null. */
  discounted: number | null;
  /** Last day of the offer (YYYY-MM-DD), when set and still running. */
  until: string | null;
  lang: "en" | "bn" | "both";
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  category: "offline" | "online";
  city?: string;
  cityLabel?: string;
  price: string;
  fee: CourseFee;
  duration: string;
  classCount: string;
  schedule: string;
  description: string;
};

export type CourseDetailData = CourseSummary & {
  seatsLeft: number | null;
  batchSize: number | null;
  introVideoUrl: string | null;
  learning: string[];
  syllabus: { title: string; topics: string[] }[];
  instructors: { name: string; role: string; bio: string }[];
  batchDates: string[];
  faqs: CourseFAQ[];
  reviews: { name: string; score: string; text: string }[];
  related: { href: string; label: string }[];
};

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  mode: "offline" | "online";
  city: string | null;
  description: string | null;
  price_bdt: number | null;
  duration: string | null;
  class_count: string | null;
  schedule: string | null;
  learning: string[] | null;
  syllabus: unknown;
  instructors: unknown;
  faqs: unknown;
  discount_fee_bdt: number | null;
  discount_until: string | null;
  fee_language: "en" | "bn" | "both" | null;
  seats_left: number | null;
  show_seats_left: boolean | null;
  batch_size: number | null;
  show_batch_size: boolean | null;
  intro_video_url: string | null;
  show_intro_video: boolean | null;
};

const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export { courseHref };

function formatPrice(v: number | null): string {
  return v == null ? "Contact us" : `৳${v.toLocaleString("en-US")}`;
}

const dhakaToday = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);

function feeOf(r: CourseRow): CourseFee {
  const running =
    r.discount_fee_bdt != null && (r.price_bdt == null || r.discount_fee_bdt < r.price_bdt) && (!r.discount_until || r.discount_until >= dhakaToday());
  return {
    actual: r.price_bdt,
    discounted: running ? r.discount_fee_bdt : null,
    until: running ? r.discount_until : null,
    lang: r.fee_language ?? "both",
  };
}

function toSummary(r: CourseRow): CourseSummary {
  const fee = feeOf(r);
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.mode,
    city: r.city ?? undefined,
    cityLabel: r.city ? capitalize(r.city) : undefined,
    price: formatPrice(fee.discounted ?? r.price_bdt),
    fee,
    duration: r.duration || "To be announced",
    classCount: r.class_count || "To be announced",
    schedule: r.schedule || "Schedule shared with the batch",
    description: r.description || "",
  };
}

const COLUMNS =
  "id, slug, title, mode, city, description, price_bdt, duration, class_count, schedule, learning, syllabus, instructors, faqs, discount_fee_bdt, discount_until, fee_language, seats_left, show_seats_left, batch_size, show_batch_size, intro_video_url, show_intro_video";

/** Every published course, in the order set by `sort_order`. */
export async function getCourses(): Promise<CourseSummary[]> {
  const rows = await load<CourseRow[]>(
    "courses",
    (db) => db.from("courses").select(COLUMNS).eq("status", "published").order("sort_order").order("title"),
    []
  );
  return rows.map(toSummary);
}

export async function getOfflineCourses(): Promise<CourseSummary[]> {
  return (await getCourses()).filter((c) => c.category === "offline");
}

export async function getOnlineCourses(): Promise<CourseSummary[]> {
  return (await getCourses()).filter((c) => c.category === "online");
}

/** One course with its upcoming batches, reviews and related courses. `city` is null for online courses. */
export async function getCourseDetail(city: string | null, slug: string): Promise<CourseDetailData | null> {
  const [row, all] = await Promise.all([
    load<CourseRow | null>(
      `course:${city ?? "online"}/${slug}`,
      (db) => {
        let q = db.from("courses").select(COLUMNS).eq("status", "published").eq("slug", slug);
        q = city ? q.eq("city", city) : q.eq("mode", "online");
        return q.limit(1).maybeSingle();
      },
      null
    ),
    getCourses(),
  ]);
  if (!row) return null;

  const today = new Date().toISOString().slice(0, 10);
  const [batches, reviewRows] = await Promise.all([
    load<{ name: string; starts_on: string | null; schedule: string | null; class_time: string | null; seats_total: number | null }[]>(
      `batches:${row.id}`,
      (db) =>
        db
          .from("batches")
          .select("name, starts_on, schedule, class_time, seats_total")
          .eq("course_id", row.id)
          .eq("status", "published")
          .or(`starts_on.gte.${today},starts_on.is.null`)
          .order("starts_on", { ascending: true, nullsFirst: false }),
      []
    ),
    load<{ author_name: string; rating: number; body: string; course_id: string | null }[]>(
      `reviews:${row.id}`,
      (db) =>
        db
          .from("reviews")
          .select("author_name, rating, body, course_id")
          .eq("status", "published")
          .or(`course_id.eq.${row.id},course_id.is.null`)
          .order("created_at", { ascending: false })
          .limit(12),
      []
    ),
  ]);

  const summary = toSummary(row);
  const reviews = [...reviewRows]
    .sort((a, b) => Number(b.course_id === row.id) - Number(a.course_id === row.id))
    .slice(0, 4)
    .map((r) => ({ name: r.author_name, score: `${r.rating}/5 ★`, text: r.body }));

  // Same program in other cities first, then other courses of the same type.
  const others = all.filter((c) => c.id !== row.id);
  const related = [...others.filter((c) => c.slug === row.slug), ...others.filter((c) => c.slug !== row.slug && c.category === summary.category)]
    .slice(0, 3)
    .map((c) => ({ href: courseHref(c), label: c.cityLabel ? `${c.title} — ${c.cityLabel}` : c.title }));

  return {
    ...summary,
    seatsLeft: row.show_seats_left && row.seats_left != null ? row.seats_left : null,
    batchSize: row.show_batch_size && row.batch_size != null ? row.batch_size : null,
    introVideoUrl: row.show_intro_video !== false && row.intro_video_url ? row.intro_video_url : null,
    learning: asStringArray(row.learning),
    syllabus: asObjectArray(row.syllabus).map((u) => ({ title: str(u.title), topics: asStringArray(u.topics) })),
    instructors: asObjectArray(row.instructors).map((p) => ({ name: str(p.name), role: str(p.role), bio: str(p.bio) })),
    faqs: asObjectArray(row.faqs).map((f) => ({ question: str(f.question), answer: str(f.answer) })),
    batchDates: batches.length
      ? batches.map((b) =>
          [b.name, b.starts_on ? `starts ${formatDate(b.starts_on)}` : null, b.schedule, b.class_time, b.seats_total ? `${b.seats_total} seats` : null]
            .filter(Boolean)
            .join(" · ")
        )
      : ["Contact us for the next batch date"],
    reviews,
    related,
  };
}

export type HomeBatch = { id: string; name: string; startsOn: string; schedule: string | null; time: string | null; mode: "offline" | "online"; href: string };

/** Upcoming batches marked "show on home", soonest first. */
export async function getHomeBatches(limit = 3): Promise<HomeBatch[]> {
  const today = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10); // Asia/Dhaka date
  type Row = { id: string; name: string; starts_on: string | null; schedule: string | null; class_time: string | null; courses: { slug: string; mode: "offline" | "online"; city: string | null; status: string } | null };
  const rows = await load<Row[]>(
    "batches:home",
    (db) =>
      db
        .from("batches")
        .select("id, name, starts_on, schedule, class_time, courses!inner(slug, mode, city, status)")
        .eq("status", "published")
        .eq("show_on_home", true)
        .eq("courses.status", "published")
        .gte("starts_on", today)
        .order("starts_on", { ascending: true })
        .limit(limit)
        .returns<Row[]>(),
    []
  );
  return rows
    .filter((r) => r.courses && r.starts_on)
    .map((r) => ({
      id: r.id,
      name: r.name,
      startsOn: formatLongDate(r.starts_on!),
      schedule: r.schedule,
      time: r.class_time,
      mode: r.courses!.mode,
      href: courseHref({ slug: r.courses!.slug, category: r.courses!.mode, city: r.courses!.city }),
    }));
}

function formatLongDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
