// Courses, batches and course reviews, loaded from Supabase.
import { asObjectArray, asStringArray, formatDate, load, str } from "./db";

export type CourseFAQ = { question: string; answer: string };

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  category: "offline" | "online";
  city?: string;
  cityLabel?: string;
  price: string;
  duration: string;
  classCount: string;
  schedule: string;
  description: string;
};

export type CourseDetailData = CourseSummary & {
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
};

const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function courseHref(c: Pick<CourseSummary, "category" | "city" | "slug">): string {
  return c.category === "offline" && c.city ? `/${c.city}/${c.slug}` : `/${c.slug}`;
}

function formatPrice(v: number | null): string {
  return v == null ? "Contact us" : `৳${v.toLocaleString("en-US")}`;
}

function toSummary(r: CourseRow): CourseSummary {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.mode,
    city: r.city ?? undefined,
    cityLabel: r.city ? capitalize(r.city) : undefined,
    price: formatPrice(r.price_bdt),
    duration: r.duration || "To be announced",
    classCount: r.class_count || "To be announced",
    schedule: r.schedule || "Schedule shared with the batch",
    description: r.description || "",
  };
}

const COLUMNS =
  "id, slug, title, mode, city, description, price_bdt, duration, class_count, schedule, learning, syllabus, instructors, faqs";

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
    load<{ name: string; starts_on: string | null; schedule: string | null; seats_total: number | null }[]>(
      `batches:${row.id}`,
      (db) =>
        db
          .from("batches")
          .select("name, starts_on, schedule, seats_total")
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
    learning: asStringArray(row.learning),
    syllabus: asObjectArray(row.syllabus).map((u) => ({ title: str(u.title), topics: asStringArray(u.topics) })),
    instructors: asObjectArray(row.instructors).map((p) => ({ name: str(p.name), role: str(p.role), bio: str(p.bio) })),
    faqs: asObjectArray(row.faqs).map((f) => ({ question: str(f.question), answer: str(f.answer) })),
    batchDates: batches.length
      ? batches.map((b) =>
          [b.name, b.starts_on ? `starts ${formatDate(b.starts_on)}` : null, b.schedule, b.seats_total ? `${b.seats_total} seats` : null]
            .filter(Boolean)
            .join(" · ")
        )
      : ["Contact us for the next batch date"],
    reviews,
    related,
  };
}
