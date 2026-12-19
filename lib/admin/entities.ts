// Which tables the admin panel manages, their form fields and how their lists look.
// Adding a column to the panel = adding one line here.
import type { Field } from "./fields";
import { courseHref } from "@/lib/course-href";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export type Column = { label: string; value: (r: Row) => string | number | null | undefined; strong?: boolean };

export type Entity = {
  key: EntityKey;
  table: string;
  label: string;          // plural, e.g. "Courses"
  singular: string;       // e.g. "course"
  description?: string;
  fields: Field[];
  /** Columns for the list query (may embed related tables). */
  select: string;
  columns: Column[];
  order: { column: string; ascending: boolean };
  /** Text columns searched by the list's search box. */
  search: string[];
  hasStatus: boolean;
  /** Public page for a row, for the "View" link. */
  publicHref?: (r: Row) => string | null;
};

export type EntityKey =
  | "courses" | "batches" | "class_sessions" | "enrollments" | "resources"
  | "blog_posts" | "success_stories" | "testimonials" | "reviews" | "mock_tests" | "practice_tests"
  | "vocab_words" | "assessment_questions" | "assessment_courses" | "branches" | "plans";

const STATUS: Field = {
  name: "status", label: "Status", kind: "select", required: true, defaultValue: "draft",
  options: [["draft", "Draft (hidden)"], ["published", "Published (live)"], ["archived", "Archived"]],
  help: "Only published items appear on the website.",
};
const SORT: Field = { name: "sort_order", label: "Sort order", kind: "int", defaultValue: "0", help: "Lower numbers appear first." };

const date = (v: unknown) =>
  v ? new Date(String(v).length === 10 ? `${v}T00:00:00+06:00` : String(v)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }) : "—";
const dateTime = (v: unknown) =>
  v ? new Date(String(v)).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" }) : "—";
const cap = (v: unknown) => (v ? String(v).charAt(0).toUpperCase() + String(v).slice(1).replace(/_/g, " ") : "—");

export const ENTITIES: Record<EntityKey, Entity> = {
  courses: {
    key: "courses", table: "courses", label: "Courses", singular: "course",
    fields: [
      { name: "title", label: "Course title", kind: "text", required: true },
      { name: "slug", label: "URL name", kind: "slug", from: "title", help: "Leave empty to create it from the title, e.g. ielts-focus." },
      { name: "mode", label: "Mode", kind: "select", required: true, options: [["offline", "Offline (classroom)"], ["online", "Online"]] },
      { name: "city", label: "Campus city", kind: "text", placeholder: "sreemangal", defaultValue: "sreemangal", help: "For offline courses: sreemangal (our campus). Ignored for online courses." },
      { name: "price_bdt", label: "Actual fee (BDT)", kind: "int", min: 0, help: "The regular course fee. Leave empty to show “Contact us”." },
      { name: "discount_fee_bdt", label: "Discounted fee (BDT)", kind: "int", min: 0, help: "Optional. Shown with the actual fee crossed out." },
      { name: "discount_until", label: "Discount valid until", kind: "date", help: "Optional. After this day only the actual fee is shown. A countdown appears while the offer runs." },
      { name: "fee_language", label: "Show the fee in", kind: "select", required: true, defaultValue: "both",
        options: [["both", "English & বাংলা (৳12,000 · ১২,০০০ টাকা)"], ["en", "English only (৳12,000)"], ["bn", "বাংলা only (১২,০০০ টাকা)"]] },
      { name: "seats_left", label: "Seats left", kind: "int", min: 0 },
      { name: "show_seats_left", label: "Show “Seats left” on the course page", kind: "bool" },
      { name: "batch_size", label: "Batch size (students per batch)", kind: "int", min: 0 },
      { name: "show_batch_size", label: "Show “Batch size” on the course page", kind: "bool" },
      { name: "intro_video_url", label: "Course introduction video", kind: "media", wide: true, help: "Paste a YouTube link (recommended) or upload an MP4 video." },
      { name: "show_intro_video", label: "Show the introduction video on the course page", kind: "bool", defaultValue: "on" },
      { name: "admission_open", label: "Show on the online admission page", kind: "bool", help: "Ticked courses can be chosen in the admission form at /admission." },
      { name: "admission_fee", label: "Amount to pay at admission (BDT)", kind: "int", min: 0, help: "Leave empty to ask for the full course fee." },
      { name: "duration", label: "Duration", kind: "text", placeholder: "10 Weeks" },
      { name: "class_count", label: "Number of classes", kind: "text", placeholder: "40 Classes" },
      { name: "schedule", label: "Schedule", kind: "text", placeholder: "Sat, Mon, Wed · 6 PM" },
      { name: "description", label: "Short description", kind: "textarea", rows: 3, wide: true },
      { name: "learning", label: "What students will learn", kind: "lines", rows: 5, wide: true, help: "One point per line." },
      { name: "syllabus", label: "Syllabus", kind: "syllabus", rows: 6, wide: true, help: "One module per line:  Module name: topic one; topic two; topic three" },
      { name: "instructors", label: "Instructors", kind: "people", rows: 3, wide: true, help: "One per line:  Name | Role | Short bio" },
      { name: "faqs", label: "FAQs", kind: "faqs", rows: 8, wide: true, help: "Q: question  (new line)  A: answer — leave a blank line between FAQs." },
      STATUS, SORT,
    ],
    select: "id, title, slug, mode, city, price_bdt, discount_fee_bdt, status, sort_order",
    columns: [
      { label: "Course", value: (r) => r.title, strong: true },
      { label: "Mode", value: (r) => [cap(r.mode), r.city && cap(r.city)].filter(Boolean).join(" · ") },
      { label: "Price", value: (r) => (r.price_bdt == null ? "—" : `৳${Number(r.price_bdt).toLocaleString("en-US")}${r.discount_fee_bdt != null ? ` → ৳${Number(r.discount_fee_bdt).toLocaleString("en-US")}` : ""}`) },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["title", "city"],
    hasStatus: true,
    publicHref: (r) => courseHref({ category: r.mode, city: r.city ?? undefined, slug: r.slug }),
  },

  batches: {
    key: "batches", table: "batches", label: "Batches", singular: "batch",
    description: "A batch is one running group of a course, with its own dates and seats.",
    fields: [
      { name: "course_id", label: "Course", kind: "relation", relation: "courses", required: true },
      { name: "name", label: "Batch name", kind: "text", required: true, placeholder: "January Morning Batch" },
      { name: "starts_on", label: "Start date", kind: "date" },
      { name: "ends_on", label: "End date", kind: "date" },
      { name: "admission_deadline", label: "Last day to apply", kind: "date", help: "Shown with a countdown on the admission page. The batch is hidden from the form after this day." },
      { name: "schedule", label: "Class days", kind: "text", placeholder: "Sat – Mon – Wed" },
      { name: "class_time", label: "Class time", kind: "text", placeholder: "10:00 AM" },
      { name: "show_on_home", label: "Show in the home page batch schedule", kind: "bool", help: "Up to 3 upcoming batches with this ticked appear on the home page, soonest first." },
      { name: "seats_total", label: "Total seats", kind: "int", min: 1 },
      { name: "branch_id", label: "Branch", kind: "relation", relation: "branches" },
      { name: "teacher_id", label: "Teacher", kind: "relation", relation: "teachers", help: "The teacher sees this class and its students in the teacher panel. Make someone a teacher under Students." },
      { name: "mode", label: "Class type", kind: "select", required: true, defaultValue: "physical", options: [["physical", "Physical (classroom)"], ["online", "Online"]] },
      { name: "meeting_link", label: "Online meeting link", kind: "url", help: "For online classes: Google Meet or Zoom link." },
      STATUS,
    ],
    select: "id, name, starts_on, status, courses(title, city)",
    columns: [
      { label: "Batch", value: (r) => r.name, strong: true },
      { label: "Course", value: (r) => [r.courses?.title, r.courses?.city && cap(r.courses.city)].filter(Boolean).join(" · ") },
      { label: "Starts", value: (r) => date(r.starts_on) },
    ],
    order: { column: "starts_on", ascending: false },
    search: ["name"],
    hasStatus: true,
  },

  class_sessions: {
    key: "class_sessions", table: "class_sessions", label: "Classes", singular: "class",
    description: "Scheduled classes. Enrolled students see these on their dashboard, with the join link.",
    fields: [
      { name: "batch_id", label: "Batch", kind: "relation", relation: "batches", required: true },
      { name: "title", label: "Class title", kind: "text", required: true, placeholder: "Writing Task 2: Opinion essays" },
      { name: "starts_at", label: "Starts (Bangladesh time)", kind: "datetime", required: true },
      { name: "ends_at", label: "Ends (Bangladesh time)", kind: "datetime" },
      { name: "topic", label: "Topic / notes for students", kind: "textarea", rows: 2, wide: true },
      { name: "location", label: "Room", kind: "text", placeholder: "Sreemangal campus, Room 2" },
      { name: "meeting_url", label: "Online class link", kind: "url", placeholder: "https://meet.google.com/..." },
      { name: "is_cancelled", label: "Class is cancelled", kind: "bool" },
    ],
    select: "id, title, starts_at, is_cancelled, batches(name, courses(title))",
    columns: [
      { label: "Class", value: (r) => (r.is_cancelled ? `${r.title} (cancelled)` : r.title), strong: true },
      { label: "Batch", value: (r) => [r.batches?.courses?.title, r.batches?.name].filter(Boolean).join(" · ") },
      { label: "When", value: (r) => dateTime(r.starts_at) },
    ],
    order: { column: "starts_at", ascending: false },
    search: ["title"],
    hasStatus: false,
  },

  enrollments: {
    key: "enrollments", table: "enrollments", label: "Enrollments", singular: "enrollment",
    description: "Put a registered student into a batch. Set status to Active so they see the course and classes on their dashboard.",
    fields: [
      { name: "user_id", label: "Student", kind: "relation", relation: "students", required: true, help: "The student must have registered on the website first." },
      { name: "batch_id", label: "Batch", kind: "relation", relation: "batches", required: true },
      { name: "status", label: "Status", kind: "select", required: true, defaultValue: "active",
        options: [["pending", "Pending"], ["active", "Active"], ["completed", "Completed"], ["cancelled", "Cancelled"]] },
      { name: "payment_status", label: "Payment", kind: "select", required: true, defaultValue: "unpaid",
        options: [["unpaid", "Unpaid"], ["partial", "Partly paid"], ["paid", "Paid"], ["refunded", "Refunded"]] },
      { name: "amount_paid_bdt", label: "Amount paid (BDT)", kind: "int", min: 0, defaultValue: "0" },
      { name: "notes", label: "Private notes", kind: "textarea", rows: 2, wide: true },
    ],
    select: "id, status, payment_status, amount_paid_bdt, created_at, profiles(full_name, email), batches(name, courses(title))",
    columns: [
      { label: "Student", value: (r) => r.profiles?.full_name || r.profiles?.email || "—", strong: true },
      { label: "Batch", value: (r) => [r.batches?.courses?.title, r.batches?.name].filter(Boolean).join(" · ") },
      { label: "Status", value: (r) => cap(r.status) },
      { label: "Payment", value: (r) => `${cap(r.payment_status)}${r.amount_paid_bdt ? ` · ৳${Number(r.amount_paid_bdt).toLocaleString("en-US")}` : ""}` },
    ],
    order: { column: "created_at", ascending: false },
    search: [],
    hasStatus: false,
  },

  resources: {
    key: "resources", table: "resources", label: "Resources", singular: "resource",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "slug", label: "URL name", kind: "slug", from: "title", help: "Leave empty to create it from the title." },
      { name: "category", label: "Section", kind: "select", required: true,
        options: [["reading", "Reading"], ["listening", "Listening"], ["writing", "Writing"], ["speaking", "Speaking"], ["others", "Others"]] },
      { name: "difficulty", label: "Level", kind: "select", required: true, defaultValue: "beginner",
        options: [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]] },
      { name: "filter_label", label: "Filter label", kind: "text", placeholder: "Academic, Task 1, Part 2..." },
      { name: "tags", label: "Tags", kind: "tags", placeholder: "vocabulary, band 7", help: "Separate with commas." },
      { name: "description", label: "Short description", kind: "textarea", rows: 2, wide: true },
      { name: "content", label: "Practice guide", kind: "paragraphs", rows: 10, wide: true, help: "Leave a blank line between paragraphs." },
      { name: "youtube_url", label: "YouTube video", kind: "url", wide: true, placeholder: "https://www.youtube.com/watch?v=...", help: "Optional. The video plays right on the resource page." },
      { name: "pdf_url", label: "PDF download", kind: "pdf", wide: true, help: "Optional. Upload a PDF; students can read or download it." },
      STATUS,
    ],
    select: "id, title, slug, category, difficulty, status, created_at",
    columns: [
      { label: "Resource", value: (r) => r.title, strong: true },
      { label: "Section", value: (r) => cap(r.category) },
      { label: "Level", value: (r) => cap(r.difficulty) },
    ],
    order: { column: "created_at", ascending: false },
    search: ["title"],
    hasStatus: true,
    publicHref: (r) => `/${r.category}/${r.slug}`,
  },

  blog_posts: {
    key: "blog_posts", table: "blog_posts", label: "Blog posts", singular: "blog post",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, wide: true },
      { name: "slug", label: "URL name", kind: "slug", from: "title", help: "Leave empty to create it from the title." },
      { name: "tags", label: "Tags", kind: "tags", placeholder: "writing, task 2", help: "Separate with commas." },
      { name: "excerpt", label: "Summary", kind: "textarea", rows: 2, wide: true, help: "Shown on the blog list and in Google results." },
      { name: "cover_image_url", label: "Cover image", kind: "image", wide: true },
      { name: "content", label: "Article", kind: "richtext", required: true, wide: true },
      { name: "author_name", label: "Author name", kind: "text", help: "Leave empty to use your profile name." },
      STATUS,
    ],
    select: "id, title, slug, status, published_at, created_at",
    columns: [
      { label: "Title", value: (r) => r.title, strong: true },
      { label: "Published", value: (r) => date(r.published_at) },
    ],
    order: { column: "created_at", ascending: false },
    search: ["title"],
    hasStatus: true,
    publicHref: (r) => `/blog/${r.slug}`,
  },

  success_stories: {
    key: "success_stories", table: "success_stories", label: "Success stories", singular: "success story",
    fields: [
      { name: "student_name", label: "Student name", kind: "text", required: true },
      { name: "band_score", label: "Overall band", kind: "decimal", required: true, min: 0, max: 9, step: 0.5 },
      { name: "test_type", label: "Test type", kind: "select", defaultValue: "academic", options: [["academic", "Academic"], ["general", "General Training"]] },
      { name: "test_date", label: "Test date", kind: "date" },
      { name: "photo_url", label: "Photo", kind: "image", wide: true, help: "A clear photo or result card. JPG/PNG/WebP, up to 10 MB." },
      { name: "detail", label: "Detail line", kind: "text", wide: true, placeholder: "L 8.5 · R 8.0 · W 7.0 · S 7.5" },
      { name: "is_featured", label: "Feature on the home page", kind: "bool" },
      STATUS, SORT,
    ],
    select: "id, student_name, band_score, test_type, is_featured, photo_url, status",
    columns: [
      { label: "Student", value: (r) => `${r.student_name}${r.is_featured ? " ★" : ""}`, strong: true },
      { label: "Band", value: (r) => Number(r.band_score).toFixed(1) },
      { label: "Type", value: (r) => cap(r.test_type) },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["student_name"],
    hasStatus: true,
  },

  testimonials: {
    key: "testimonials", table: "testimonials", label: "Video & photo reviews", singular: "video or photo review",
    description: "Review videos and screenshots. Videos play on the website (they load only when tapped). Featured ones also appear on the home page.",
    fields: [
      { name: "kind", label: "Type", kind: "select", required: true, defaultValue: "video", options: [["video", "Video"], ["image", "Photo / screenshot"]] },
      { name: "student_name", label: "Student name (optional)", kind: "text" },
      { name: "media_url", label: "Video or photo", kind: "media", required: true, wide: true, help: "Upload an MP4 video (up to 50 MB) or an image. You can also paste a Facebook video link; it will open on Facebook." },
      { name: "poster_url", label: "Video thumbnail", kind: "image", wide: true, help: "For videos: the picture shown before the video plays." },
      { name: "caption", label: "Caption", kind: "textarea", rows: 2, wide: true },
      { name: "facebook_url", label: "Facebook post link (optional)", kind: "url" },
      { name: "course_id", label: "Course (optional)", kind: "relation", relation: "courses" },
      { name: "is_featured", label: "Show on the home page", kind: "bool" },
      STATUS, SORT,
    ],
    select: "id, kind, student_name, caption, is_featured, status, sort_order",
    columns: [
      { label: "Review", value: (r) => `${r.student_name || (r.caption ?? "").slice(0, 50) || "Review"}${r.is_featured ? " ★" : ""}`, strong: true },
      { label: "Type", value: (r) => cap(r.kind) },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["student_name", "caption"],
    hasStatus: true,
    publicHref: () => "/success-stories#reviews",
  },

  practice_tests: {
    key: "practice_tests", table: "practice_tests", label: "Practice library", singular: "practice test",
    description: "Cambridge IELTS tests shown to approved students in their dashboard (Practice library). Each one opens its link in a new tab.",
    fields: [
      { name: "module", label: "Module", kind: "select", required: true, defaultValue: "listening", options: [["listening", "Listening"], ["reading", "Reading"]] },
      { name: "book", label: "Cambridge book number", kind: "int", required: true, min: 1, max: 99, placeholder: "21" },
      { name: "test_no", label: "Test number", kind: "int", required: true, min: 1, max: 9, placeholder: "1" },
      { name: "title", label: "Title", kind: "text", required: true, wide: true, placeholder: "Cambridge IELTS 21 Academic Listening Test 1" },
      { name: "url", label: "Test link", kind: "url", required: true, wide: true },
      STATUS, SORT,
    ],
    select: "id, title, module, book, test_no, status",
    columns: [
      { label: "Test", value: (r) => r.title, strong: true },
      { label: "Module", value: (r) => cap(r.module) },
    ],
    order: { column: "book", ascending: false },
    search: ["title"],
    hasStatus: true,
    publicHref: () => "/dashboard/practice",
  },

  reviews: {
    key: "reviews", table: "reviews", label: "Reviews", singular: "review",
    description: "Reviews you add, and reviews students send from a course page. Student reviews arrive as Draft: publish the ones you want to show.",
    fields: [
      { name: "author_name", label: "Student name", kind: "text", required: true },
      { name: "rating", label: "Rating", kind: "select", required: true, defaultValue: "5",
        options: [["5", "★★★★★ 5"], ["4", "★★★★ 4"], ["3", "★★★ 3"], ["2", "★★ 2"], ["1", "★ 1"]] },
      { name: "course_id", label: "Course (optional)", kind: "relation", relation: "courses", help: "Shows the review on that course's page." },
      { name: "body", label: "Review", kind: "textarea", required: true, rows: 4, wide: true },
      STATUS,
    ],
    select: "id, author_name, rating, status, source, courses(title)",
    columns: [
      { label: "Student", value: (r) => `${r.author_name}${r.source === "student" ? " (sent by student)" : ""}`, strong: true },
      { label: "Rating", value: (r) => "★".repeat(r.rating) },
      { label: "Course", value: (r) => r.courses?.title ?? "—" },
    ],
    order: { column: "created_at", ascending: false },
    search: ["author_name", "body"],
    hasStatus: true,
  },

  mock_tests: {
    key: "mock_tests", table: "mock_tests", label: "Mock tests", singular: "mock test",
    description: "Save the test first, then add its questions and answers below the form.",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "slug", label: "URL name", kind: "slug", from: "title", help: "Leave empty to create it from the title." },
      { name: "module", label: "Module", kind: "select", required: true,
        options: [["reading", "Reading"], ["listening", "Listening"], ["writing", "Writing"], ["speaking", "Speaking"], ["full", "Full test"]] },
      { name: "duration_minutes", label: "Time limit (minutes)", kind: "int", required: true, min: 1, defaultValue: "20" },
      { name: "description", label: "Description", kind: "textarea", rows: 2, wide: true },
      { name: "visibility", label: "Who can take it", kind: "select", required: true, defaultValue: "private",
        options: [["public", "Public (everyone)"], ["private", "Private (only students you give access)"]],
        help: "Give private tests to students in the Access section below this form." },
      { name: "all_approved", label: "Private: give to all approved students automatically", kind: "bool" },
      { name: "is_free", label: "Public: open without an account", kind: "bool", defaultValue: "on" },
      STATUS,
    ],
    select: "id, title, slug, module, duration_minutes, status, visibility, mock_questions(count)",
    columns: [
      { label: "Test", value: (r) => r.title, strong: true },
      { label: "Module", value: (r) => cap(r.module) },
      { label: "Access", value: (r) => (r.visibility === "public" ? "Public" : "Private 🔒") },
      { label: "Questions", value: (r) => r.mock_questions?.[0]?.count ?? 0 },
      { label: "Time", value: (r) => `${r.duration_minutes} min` },
    ],
    order: { column: "created_at", ascending: false },
    search: ["title"],
    hasStatus: true,
  },

  vocab_words: {
    key: "vocab_words", table: "vocab_words", label: "Vocabulary flashcards", singular: "flashcard",
    description: "Words shown on the IELTS Vocabulary Flashcards tool (/tools/vocabulary).",
    fields: [
      { name: "word", label: "English word", kind: "text", required: true },
      { name: "part_of_speech", label: "Part of speech", kind: "select", defaultValue: "noun",
        options: [["noun", "Noun"], ["verb", "Verb"], ["adjective", "Adjective"], ["adverb", "Adverb"], ["phrase", "Phrase"]] },
      { name: "bangla", label: "Bangla meaning", kind: "text", required: true, wide: true },
      { name: "example", label: "Example sentence", kind: "textarea", rows: 2, wide: true },
      { ...STATUS, defaultValue: "published" }, SORT,
    ],
    select: "id, word, part_of_speech, bangla, status, sort_order",
    columns: [
      { label: "Word", value: (r) => r.word, strong: true },
      { label: "Meaning", value: (r) => r.bangla },
      { label: "Type", value: (r) => cap(r.part_of_speech) },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["word", "bangla"],
    hasStatus: true,
    publicHref: () => "/tools/vocabulary",
  },

  assessment_questions: {
    key: "assessment_questions", table: "assessment_questions", label: "Free assessment: questions", singular: "assessment question",
    description: "Questions of the Free Assessment (/free-assessment). Each answer gives points to the recommended courses; the course with most points is recommended.",
    fields: [
      { name: "topic", label: "Short topic", kind: "text", placeholder: "Your goal" },
      { name: "prompt", label: "Question", kind: "text", required: true, wide: true },
      { name: "options", label: "Answers", kind: "options", required: true, rows: 7, wide: true,
        help: "One answer per line:  Answer text | course-code +2, course-code +1 | reason shown in the result.  Optional extras: | level 0-3 | weak grammar/speaking/writing.  Course codes are listed under “Free assessment: courses”." },
      { ...STATUS, defaultValue: "published" }, SORT,
    ],
    select: "id, topic, prompt, options, status, sort_order",
    columns: [
      { label: "Question", value: (r) => r.prompt, strong: true },
      { label: "Topic", value: (r) => r.topic },
      { label: "Answers", value: (r) => (Array.isArray(r.options) ? r.options.length : 0) },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["prompt", "topic"],
    hasStatus: true,
    publicHref: () => "/free-assessment",
  },

  assessment_courses: {
    key: "assessment_courses", table: "assessment_courses", label: "Free assessment: courses", singular: "recommended course",
    description: "The courses the Free Assessment can recommend. Answers give points to these by their code.",
    fields: [
      { name: "title", label: "Course name", kind: "text", required: true, wide: true },
      { name: "code", label: "Code", kind: "slug", from: "title", help: "Short code used in the answers, e.g. offline-focus. Changing it breaks answers that use the old code." },
      { name: "href", label: "Link", kind: "text", required: true, placeholder: "/courses or https://...", help: "Page the “View course” button opens." },
      { name: "blurb", label: "Description", kind: "textarea", rows: 2, wide: true },
      { name: "best_for", label: "Best for", kind: "text", wide: true },
      { ...STATUS, defaultValue: "published" }, SORT,
    ],
    select: "id, title, code, status, sort_order",
    columns: [
      { label: "Course", value: (r) => r.title, strong: true },
      { label: "Code", value: (r) => r.code },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["title", "code"],
    hasStatus: true,
    publicHref: () => "/free-assessment",
  },

  branches: {
    key: "branches", table: "branches", label: "Branches", singular: "branch",
    description: "Academy branches. Students, classes and teachers can belong to a branch.",
    fields: [
      { name: "name", label: "Branch name", kind: "text", required: true, placeholder: "Sreemangal (main campus)" },
      { name: "phone", label: "Phone", kind: "text" },
      { name: "address", label: "Address", kind: "textarea", rows: 2, wide: true },
      { name: "manager", label: "Branch manager", kind: "text" },
      { name: "is_active", label: "Active", kind: "bool", defaultValue: "on" },
      SORT,
    ],
    select: "id, name, phone, is_active, sort_order",
    columns: [
      { label: "Branch", value: (r) => r.name, strong: true },
      { label: "Phone", value: (r) => r.phone },
      { label: "Active", value: (r) => (r.is_active ? "Yes" : "No") },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["name"],
    hasStatus: false,
  },

  plans: {
    key: "plans", table: "plans", label: "Plans", singular: "plan",
    description: "Access plans for the student portal. Paid = full course access; Demo = short trial.",
    fields: [
      { name: "name", label: "Plan name", kind: "text", required: true, placeholder: "Full access" },
      { name: "plan_type", label: "Type", kind: "select", required: true, defaultValue: "paid", options: [["paid", "Paid"], ["demo", "Demo (trial)"]] },
      { name: "duration_days", label: "Access length (days)", kind: "int", min: 1, required: true, defaultValue: "90", help: "Giving a student this plan sets their access end date this many days ahead." },
      { name: "price_bdt", label: "Price (BDT)", kind: "int", min: 0, defaultValue: "0" },
      { name: "max_mock_attempts", label: "Mock test attempts allowed", kind: "int", min: 0, help: "Leave empty for no limit." },
      { name: "description", label: "Description", kind: "textarea", rows: 2, wide: true },
      { name: "is_active", label: "Active", kind: "bool", defaultValue: "on" },
      SORT,
    ],
    select: "id, name, plan_type, duration_days, price_bdt, is_active, sort_order",
    columns: [
      { label: "Plan", value: (r) => r.name, strong: true },
      { label: "Type", value: (r) => cap(r.plan_type) },
      { label: "Length", value: (r) => `${r.duration_days} days` },
      { label: "Price", value: (r) => (r.price_bdt ? `৳${Number(r.price_bdt).toLocaleString("en-IN")}` : "Free") },
    ],
    order: { column: "sort_order", ascending: true },
    search: ["name"],
    hasStatus: false,
  },
};

export const ENTITY_KEYS = Object.keys(ENTITIES) as EntityKey[];
export const getEntity = (key: string): Entity | null => (ENTITY_KEYS as string[]).includes(key) ? ENTITIES[key as EntityKey] : null;

export type AdminNavItem = { href: string; label: string; soon?: boolean; external?: boolean };
export type AdminNavGroup = { title: string; items: AdminNavItem[] };

/** Admin sidebar, grouped. "soon" items are part of the Mock Test portal plan and not built yet. */
export const ADMIN_GROUPS: AdminNavGroup[] = [
  { title: "", items: [{ href: "/admin", label: "Overview" }] },
  {
    title: "Mock Test portal",
    items: [
      { href: "/admin/students", label: "Students & access" },
      { href: "/admin/batches", label: "Classes (batches)" },
      { href: "/admin/branches", label: "Branches" },
      { href: "/admin/plans", label: "Plans" },
      { href: "/admin/question-bank", label: "Question bank", soon: true },
      { href: "/admin/mock-builder", label: "Mock test builder", soon: true },
      { href: "/admin/reviews-queue", label: "Writing & speaking reviews", soon: true },
      { href: "/teacher", label: "Teacher panel", external: true },
      { href: "/mock-test", label: "Open the portal", external: true },
    ],
  },
  {
    title: "Admissions & students",
    items: [
      { href: "/admin/admissions", label: "Admissions" },
      { href: "/admin/leads", label: "Leads" },
      { href: "/admin/enrollments", label: "Enrollments" },
      { href: "/admin/admission-settings", label: "Payment settings" },
    ],
  },
  {
    title: "Courses",
    items: [
      { href: "/admin/courses", label: "Courses" },
      { href: "/admin/class_sessions", label: "Class schedule" },
      { href: "/admin/home-batches", label: "Home batch section" },
    ],
  },
  {
    title: "Website content",
    items: [
      { href: "/admin/resources", label: "Free resources" },
      { href: "/admin/blog_posts", label: "Blog" },
      { href: "/admin/success_stories", label: "Success stories" },
      { href: "/admin/testimonials", label: "Video reviews" },
      { href: "/admin/reviews", label: "Reviews" },
      { href: "/admin/vocab_words", label: "Flashcards" },
      { href: "/admin/assessment_questions", label: "Assessment questions" },
      { href: "/admin/assessment_courses", label: "Assessment courses" },
      { href: "/admin/site-content", label: "About, contact & social" },
      { href: "/admin/study-abroad-form", label: "Study abroad form" },
    ],
  },
  {
    title: "Old system (hidden from site)",
    items: [
      { href: "/admin/mock_tests", label: "Old mock tests" },
      { href: "/admin/practice_tests", label: "Old practice library" },
    ],
  },
  { title: "Settings", items: [{ href: "/admin/admins", label: "Admins" }] },
];

/** Flat list (kept for code that needs every admin link). */
export const ADMIN_NAV: [string, string][] = ADMIN_GROUPS.flatMap((g) => g.items.filter((i) => !i.soon && !i.external).map((i) => [i.href, i.label] as [string, string]));
