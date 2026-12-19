// Editable page texts (About, Philosophy, Study Abroad) and contact / social details.
// Each section is one JSON row in site_settings. The defaults below keep the site working
// when a row is missing, and are what the admin form shows the first time.
import { cache } from "react";
import { site, branches } from "@/lib/site";
import { load } from "./db";

export type Pair = { title: string; text: string };

export type SField = {
  name: string;
  label: string;
  kind: "text" | "textarea" | "pairs" | "paragraphs";
  help?: string;
  rows?: number;
  max?: number;
};

export type ContactInfo = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  addressBn: string;
  hours: string;
  mapUrl: string;
  socials: Pair[]; // title = network name, text = link
};

export type AboutPage = {
  heroTitle: string;
  heroText: string;
  missionTitle: string;
  mission: string[];
  values: Pair[];
  offersTitle: string;
};

export type PhilosophyPage = {
  heroTitle: string;
  heroText: string;
  principlesTitle: string;
  principles: Pair[];
  cycleTitle: string;
  cycle: Pair[];
  quote: string;
};

export type StudyAbroadPage = {
  heroTitle: string;
  heroText: string;
  bookingTitle: string;
  bookingText: string;
};

export const CONTACT_DEFAULTS: ContactInfo = {
  phone: site.phone,
  whatsapp: site.whatsapp,
  email: site.email,
  address: site.address,
  addressBn: site.addressBn,
  hours: branches[0].hours,
  mapUrl: branches[0].mapUrl,
  socials: site.socials.map((s) => ({ title: s.label, text: s.href })),
};

export const ABOUT_DEFAULTS: AboutPage = {
  heroTitle: "Helping learners reach their IELTS goals with confidence",
  heroText:
    "Explotar IELTS Academy is an IELTS preparation academy in Bangladesh. We combine structured teaching, regular practice and honest feedback so you can walk into the exam prepared.",
  missionTitle: "Make quality IELTS preparation accessible",
  mission: [
    "For many students, a good IELTS score is the first step towards studying or working abroad. Our mission is to give every learner a clear plan, the right practice and the feedback they need to improve, whether they join us in class or online.",
    "We focus on the skills the exam actually tests: understanding questions, managing time, writing clearly and speaking fluently, rather than memorised shortcuts.",
  ],
  values: [
    { title: "Clarity", text: "Every lesson has a clear purpose, and every learner knows how it connects to their target band." },
    { title: "Practice", text: "Skills improve with focused, repeated practice, so we build it into every week." },
    { title: "Honest feedback", text: "Specific, actionable feedback on your work, with no empty praise." },
    { title: "Support", text: "A friendly environment where asking questions is encouraged." },
  ],
  offersTitle: "Everything you need to prepare",
};

export const PHILOSOPHY_DEFAULTS: PhilosophyPage = {
  heroTitle: "Learning IELTS should feel clear, structured and achievable",
  heroText: "Our approach is simple: understand the test, practise the right skills, learn from feedback and repeat until you are ready.",
  principlesTitle: "Five ideas behind every class",
  principles: [
    { title: "Start with where you are", text: "Every learner begins with a diagnostic so we know your current level in each module. A good plan starts from an honest baseline, not a one-size-fits-all syllabus." },
    { title: "Understand the test, then master it", text: "We teach the format, the question types and the band descriptors first. When you know exactly what examiners look for, your practice becomes targeted." },
    { title: "Practise with purpose", text: "Practice is most useful when it is focused. Each task has a goal, such as timing, vocabulary range, coherence or accuracy, so effort turns into improvement." },
    { title: "Feedback that you can act on", text: "Marks alone do not help. We explain why an answer worked or did not, and give a specific next step you can apply in your following attempt." },
    { title: "Test under real conditions", text: "Regular timed mock tests build stamina and calm. By exam day, the format and the clock should feel familiar." },
  ],
  cycleTitle: "The learning cycle",
  cycle: [
    { title: "Assess", text: "Diagnostic test and goal setting" },
    { title: "Learn", text: "Strategy and skill lessons per module" },
    { title: "Practise", text: "Guided tasks and homework" },
    { title: "Review", text: "Feedback and error analysis" },
    { title: "Test", text: "Full mock test and band estimate" },
  ],
  quote: "“Progress comes from clear goals, consistent practice and feedback you can use.”",
};

export const STUDY_ABROAD_DEFAULTS: StudyAbroadPage = {
  heroTitle: "Your journey abroad starts here",
  heroText:
    "Share your academic profile and get a free assessment from the Explotar team: the right country, university, scholarship options and a clear plan for your student visa.",
  bookingTitle: "Free Profile Assessment & Counselling Request",
  bookingText: "আপনার একাডেমিক তথ্য দিন। আমাদের কাউন্সেলর আপনার প্রোফাইল দেখে উপযুক্ত দেশ ও ইউনিভার্সিটি সাজেস্ট করবেন এবং ফ্রি কাউন্সেলিংয়ের জন্য যোগাযোগ করবেন।",
};

const pairsField = (name: string, label: string, help: string, rows = 6): SField => ({ name, label, kind: "pairs", help, rows });

export const SETTINGS = {
  site_contact: {
    title: "Contact options & social media",
    description: "Used in the header, footer, contact page, social links page and WhatsApp buttons.",
    paths: ["/"],
    defaults: CONTACT_DEFAULTS as unknown as Record<string, unknown>,
    fields: [
      { name: "phone", label: "Phone number", kind: "text", max: 30 },
      { name: "whatsapp", label: "WhatsApp number (with country code, digits only)", kind: "text", max: 20, help: "Example: 8801782064876" },
      { name: "email", label: "Email", kind: "text", max: 120 },
      { name: "address", label: "Address (English)", kind: "text", max: 200 },
      { name: "addressBn", label: "Address (বাংলা)", kind: "text", max: 200 },
      { name: "hours", label: "Office hours", kind: "text", max: 80 },
      { name: "mapUrl", label: "Google Maps link", kind: "text", max: 600 },
      pairsField("socials", "Social media links", "One per line:  Name | https://link   e.g.  Facebook | https://www.facebook.com/Explotar23", 8),
    ] as SField[],
  },
  about_page: {
    title: "About Us page",
    description: "Texts of /about.",
    paths: ["/about"],
    defaults: ABOUT_DEFAULTS as unknown as Record<string, unknown>,
    fields: [
      { name: "heroTitle", label: "Page title", kind: "text", max: 160 },
      { name: "heroText", label: "Intro text", kind: "textarea", rows: 3, max: 600 },
      { name: "missionTitle", label: "Mission heading", kind: "text", max: 160 },
      { name: "mission", label: "Mission text", kind: "paragraphs", rows: 6, help: "Leave a blank line between paragraphs.", max: 3000 },
      pairsField("values", "Our values", "One per line:  Title | text"),
      { name: "offersTitle", label: "“What we offer” heading", kind: "text", max: 160 },
    ] as SField[],
  },
  philosophy_page: {
    title: "Our Philosophy page",
    description: "Texts of /philosophy.",
    paths: ["/philosophy"],
    defaults: PHILOSOPHY_DEFAULTS as unknown as Record<string, unknown>,
    fields: [
      { name: "heroTitle", label: "Page title", kind: "text", max: 160 },
      { name: "heroText", label: "Intro text", kind: "textarea", rows: 3, max: 600 },
      { name: "principlesTitle", label: "Principles heading", kind: "text", max: 160 },
      pairsField("principles", "Principles", "One per line:  Title | text", 7),
      { name: "cycleTitle", label: "Learning cycle heading", kind: "text", max: 160 },
      pairsField("cycle", "Learning cycle steps", "One per line:  Step | short text"),
      { name: "quote", label: "Quote", kind: "textarea", rows: 2, max: 400 },
    ] as SField[],
  },
  study_abroad_page: {
    title: "Study Abroad page",
    description: "Header and form texts of /study-abroad. Edit the form questions under “Study abroad form”. Submitted profiles arrive in Leads.",
    paths: ["/study-abroad"],
    defaults: STUDY_ABROAD_DEFAULTS as unknown as Record<string, unknown>,
    fields: [
      { name: "heroTitle", label: "Page title", kind: "text", max: 160 },
      { name: "heroText", label: "Intro text", kind: "textarea", rows: 3, max: 600 },
      { name: "bookingTitle", label: "Form heading", kind: "text", max: 160 },
      { name: "bookingText", label: "Form intro text", kind: "textarea", rows: 2, max: 600 },
    ] as SField[],
  },
} as const;

export type SettingsKey = keyof typeof SETTINGS;
export const SETTINGS_KEYS = Object.keys(SETTINGS) as SettingsKey[];

/** Loads one settings row merged over its defaults (empty values fall back to the default). */
async function getSettings<T>(key: SettingsKey): Promise<T> {
  const row = await load<{ value: Record<string, unknown> } | null>(
    `settings:${key}`,
    (db) => db.from("site_settings").select("value").eq("key", key).maybeSingle(),
    null
  );
  const merged: Record<string, unknown> = { ...SETTINGS[key].defaults };
  for (const [k, v] of Object.entries(row?.value ?? {})) {
    if (v == null) continue;
    if (typeof v === "string" && !v.trim()) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    merged[k] = v;
  }
  return merged as T;
}

export const getContactInfo = cache(() => getSettings<ContactInfo>("site_contact"));
export const getAboutPage = () => getSettings<AboutPage>("about_page");
export const getPhilosophyPage = () => getSettings<PhilosophyPage>("philosophy_page");
export const getStudyAbroadPage = () => getSettings<StudyAbroadPage>("study_abroad_page");

/** "01782-064876" -> "+8801782064876" for tel: links. */
export function phoneIntl(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("880")) return `+${d}`;
  if (d.startsWith("0")) return `+88${d}`;
  return d ? `+${d}` : "";
}

// Conversions between stored values and the admin form text.
export function encodeSetting(f: SField, v: unknown): string {
  if (f.kind === "pairs") return Array.isArray(v) ? (v as Pair[]).map((p) => `${p.title} | ${p.text}`).join("\n") : "";
  if (f.kind === "paragraphs") return Array.isArray(v) ? (v as string[]).join("\n\n") : String(v ?? "");
  return String(v ?? "");
}

export function decodeSetting(f: SField, raw: string): unknown {
  const text = raw.trim().slice(0, f.max ?? 4000);
  if (f.kind === "pairs")
    return text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 30)
      .map((l) => {
        const i = l.indexOf("|");
        return i === -1 ? { title: l, text: "" } : { title: l.slice(0, i).trim(), text: l.slice(i + 1).trim() };
      });
  if (f.kind === "paragraphs") return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return text;
}
