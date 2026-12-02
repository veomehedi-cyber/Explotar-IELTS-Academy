// Online admission: courses open for admission, and payment settings (editable in admin).
import { courseHref } from "@/lib/course-href";
import { asStringArray, load } from "./db";

export type PaymentMethodId = "bkash" | "nagad" | "rocket";

export type PaymentAccount = {
  enabled: boolean;
  number: string;
  /** personal: Send Money · agent: Cash Out · merchant: Payment */
  accountType: "personal" | "agent" | "merchant";
  note: string;
};

export type AdmissionSettings = {
  open: boolean;
  closedMessage: string;
  payNowText: string;
  successMessage: string;
  methods: Record<PaymentMethodId, PaymentAccount>;
};

export const PAYMENT_METHODS: { id: PaymentMethodId; name: string; nameBn: string; logo: string; color: string }[] = [
  { id: "bkash", name: "bKash", nameBn: "বিকাশ", logo: "/payments/bkash.png", color: "#E2136E" },
  { id: "nagad", name: "Nagad", nameBn: "নগদ", logo: "/payments/nagad.png", color: "#EC1C24" },
  { id: "rocket", name: "Rocket", nameBn: "রকেট", logo: "/payments/rocket.png", color: "#8C3494" },
];

const account = (): PaymentAccount => ({ enabled: true, number: "", accountType: "personal", note: "" });

export const ADMISSION_DEFAULTS: AdmissionSettings = {
  open: true,
  closedMessage: "এই মুহূর্তে অনলাইন ভর্তি বন্ধ আছে। বিস্তারিত জানতে আমাদের কল বা WhatsApp করুন।",
  payNowText: "নিচের যেকোনো নাম্বারে কোর্স ফি পাঠিয়ে Transaction ID ও স্ক্রিনশট দিন।",
  successMessage: "আমাদের টিম আপনার পেমেন্ট যাচাই করে ২৪ ঘণ্টার মধ্যে কল/WhatsApp-এ যোগাযোগ করবে।",
  methods: { bkash: account(), nagad: account(), rocket: account() },
};

export const ADMISSION_SETTINGS_KEY = "admission_settings";

export async function getAdmissionSettings(): Promise<AdmissionSettings> {
  const row = await load<{ value: Partial<AdmissionSettings> } | null>(
    "settings:admission",
    (db) => db.from("site_settings").select("value").eq("key", ADMISSION_SETTINGS_KEY).maybeSingle(),
    null
  );
  const v = row?.value ?? {};
  const methods = { ...ADMISSION_DEFAULTS.methods };
  for (const m of PAYMENT_METHODS) methods[m.id] = { ...account(), ...(v.methods?.[m.id] ?? {}) };
  return { ...ADMISSION_DEFAULTS, ...v, methods };
}

/** Methods a student can pay with: switched on and with a number. */
export function usableMethods(s: AdmissionSettings) {
  return PAYMENT_METHODS.filter((m) => s.methods[m.id].enabled && s.methods[m.id].number.trim());
}

export type AdmissionBatch = {
  id: string;
  name: string;
  startsOn: string | null;
  deadline: string | null;
  schedule: string | null;
  time: string | null;
};

export type AdmissionCourse = {
  id: string;
  slug: string;
  title: string;
  mode: "offline" | "online";
  city: string | null;
  href: string;
  description: string;
  duration: string;
  classCount: string;
  fee: number | null;
  payNow: number | null;
  highlights: string[];
  batches: AdmissionBatch[];
};

type Row = {
  id: string; slug: string; title: string; mode: "offline" | "online"; city: string | null; description: string | null;
  duration: string | null; class_count: string | null; price_bdt: number | null; admission_fee: number | null; learning: unknown;
  batches: { id: string; name: string; starts_on: string | null; admission_deadline: string | null; schedule: string | null; class_time: string | null; status: string }[];
};

const dhakaToday = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);

export async function getAdmissionCourses(): Promise<AdmissionCourse[]> {
  const rows = await load<Row[]>(
    "admission:courses",
    (db) =>
      db
        .from("courses")
        .select("id, slug, title, mode, city, description, duration, class_count, price_bdt, admission_fee, learning, batches(id, name, starts_on, admission_deadline, schedule, class_time, status)")
        .eq("status", "published")
        .eq("admission_open", true)
        .order("sort_order", { ascending: true })
        .returns<Row[]>(),
    []
  );
  const today = dhakaToday();
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    mode: r.mode,
    city: r.city,
    href: courseHref({ slug: r.slug, category: r.mode, city: r.city }),
    description: r.description ?? "",
    duration: r.duration ?? "",
    classCount: r.class_count ?? "",
    fee: r.price_bdt,
    payNow: r.admission_fee ?? r.price_bdt,
    highlights: asStringArray(r.learning).slice(0, 4),
    batches: (r.batches ?? [])
      .filter((b) => b.status === "published" && (!b.starts_on || b.starts_on >= today) && (!b.admission_deadline || b.admission_deadline >= today))
      .sort((a, b) => (a.starts_on ?? "9999").localeCompare(b.starts_on ?? "9999"))
      .map((b) => ({ id: b.id, name: b.name, startsOn: b.starts_on, deadline: b.admission_deadline, schedule: b.schedule, time: b.class_time })),
  }));
}

export const taka = (n: number | null | undefined) => (n == null ? "যোগাযোগ করুন" : `৳${n.toLocaleString("en-IN")}`);

export function longDate(iso: string | null) {
  if (!iso) return "";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export const ADMISSION_STATUS: Record<string, [string, string]> = {
  pending: ["Waiting for check", "bg-amber-50 text-amber-800 ring-amber-200"],
  verified: ["Payment verified", "bg-sky-50 text-sky-800 ring-sky-200"],
  enrolled: ["Enrolled", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  rejected: ["Rejected", "bg-rose-50 text-rose-800 ring-rose-200"],
};
