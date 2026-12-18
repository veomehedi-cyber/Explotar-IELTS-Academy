// Study abroad counselling content (Admin -> Study abroad).
import { load } from "./db";

export type StudyAbroadItem = {
  id: string;
  section: SectionKey;
  title: string;
  summary: string;
  content: string;
  imageUrl: string | null;
  linkUrl: string | null;
};

export type SectionKey = "guideline" | "country" | "university" | "admission" | "scholarship" | "visa" | "other";

export const SECTIONS: { key: SectionKey; title: string; bn: string; icon: string }[] = [
  { key: "guideline", title: "Guidelines", bn: "প্রস্তুতির গাইডলাইন", icon: "🧭" },
  { key: "country", title: "Country selection", bn: "দেশ নির্বাচন", icon: "🌍" },
  { key: "university", title: "University selection", bn: "বিশ্ববিদ্যালয় নির্বাচন", icon: "🎓" },
  { key: "admission", title: "Admission requirements", bn: "ভর্তির প্রয়োজনীয়তা", icon: "📄" },
  { key: "scholarship", title: "Scholarship opportunities", bn: "স্কলারশিপ", icon: "🏆" },
  { key: "visa", title: "Visa processing", bn: "ভিসা প্রসেসিং", icon: "🛂" },
  { key: "other", title: "Other information", bn: "অন্যান্য তথ্য", icon: "💡" },
];

export async function getStudyAbroadItems(): Promise<StudyAbroadItem[]> {
  type Row = { id: string; section: SectionKey; title: string; summary: string | null; content: string | null; image_url: string | null; link_url: string | null };
  const rows = await load<Row[]>(
    "study_abroad_items",
    (db) => db.from("study_abroad_items").select("id, section, title, summary, content, image_url, link_url").eq("status", "published").order("sort_order").order("title"),
    []
  );
  return rows.map((r) => ({ id: r.id, section: r.section, title: r.title, summary: r.summary ?? "", content: r.content ?? "", imageUrl: r.image_url, linkUrl: r.link_url }));
}
