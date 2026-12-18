// Site search across courses, free resources, blog posts, study abroad and the fixed pages / tools.
import { courseHref } from "@/lib/course-href";
import { cleanSearch } from "@/lib/admin/search";
import { load } from "./db";

export type SearchHit = { group: string; title: string; text: string; href: string };

const PAGES: SearchHit[] = [
  { group: "Pages & tools", title: "IELTS band score calculator", text: "Convert Listening and Reading answers to bands and get your overall band.", href: "/tools/band-score-calculator" },
  { group: "Pages & tools", title: "IELTS vocabulary flashcards", text: "Academic words with Bangla meanings and examples.", href: "/tools/vocabulary" },
  { group: "Pages & tools", title: "Typing practice", text: "Practise typing for the computer-delivered IELTS.", href: "/tools/typing-practice" },
  { group: "Pages & tools", title: "Free assessment", text: "Find the right course in 2 minutes.", href: "/free-assessment" },
  { group: "Pages & tools", title: "Mock tests", text: "Free IELTS reading, listening and writing mock tests.", href: "/mock-test" },
  { group: "Pages & tools", title: "Study abroad counselling", text: "Country, university, scholarship and visa guidance. Book a session.", href: "/study-abroad" },
  { group: "Pages & tools", title: "Online admission", text: "Apply for a batch and pay online (bKash).", href: "/admission" },
  { group: "Pages & tools", title: "All courses", text: "Online and offline IELTS and Spoken English courses.", href: "/courses" },
  { group: "Pages & tools", title: "Success stories", text: "Student band scores and reviews.", href: "/success-stories" },
  { group: "Pages & tools", title: "About us", text: "Our mission, values and team.", href: "/about" },
  { group: "Pages & tools", title: "Our philosophy", text: "How we teach IELTS.", href: "/philosophy" },
  { group: "Pages & tools", title: "Contact & directions", text: "Phone, WhatsApp, email and our Sreemangal campus.", href: "/contact" },
  { group: "Pages & tools", title: "British Council test venue guide", text: "IELTS test venues and exam day tips.", href: "/british-council-test-venue" },
  { group: "Pages & tools", title: "IELTS Speaking resources", text: "Part 1, 2 and 3 practice.", href: "/speaking" },
  { group: "Pages & tools", title: "IELTS Listening resources", text: "Section 1–4 practice.", href: "/listening" },
  { group: "Pages & tools", title: "IELTS Reading resources", text: "Academic and General reading practice.", href: "/reading" },
  { group: "Pages & tools", title: "IELTS Writing resources", text: "Task 1 and Task 2 guides.", href: "/writing" },
];

const strip = (html: string | null) => (html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const cut = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function searchSite(raw: string): Promise<SearchHit[]> {
  const q = cleanSearch(raw);
  if (q.length < 2) return [];
  const like = `%${q}%`;
  const words = q.toLowerCase().split(" ").filter(Boolean);

  type C = { slug: string; title: string; mode: "offline" | "online"; city: string | null; description: string | null };
  type R = { slug: string; category: string; title: string; description: string | null };
  type B = { slug: string; title: string; excerpt: string | null };
  type S = { title: string; summary: string | null; section: string };

  const [courses, resources, posts, abroad] = await Promise.all([
    load<C[]>("search:courses", (db) => db.from("courses").select("slug, title, mode, city, description").eq("status", "published").or(`title.ilike.${like},description.ilike.${like}`).limit(8), []),
    load<R[]>("search:resources", (db) => db.from("resources").select("slug, category, title, description").eq("status", "published").or(`title.ilike.${like},description.ilike.${like},filter_label.ilike.${like}`).limit(12), []),
    load<B[]>("search:blog", (db) => db.from("blog_posts").select("slug, title, excerpt").eq("status", "published").or(`title.ilike.${like},excerpt.ilike.${like}`).limit(10), []),
    load<S[]>("search:abroad", (db) => db.from("study_abroad_items").select("title, summary, section").eq("status", "published").or(`title.ilike.${like},summary.ilike.${like}`).limit(8), []),
  ]);

  const pages = PAGES.filter((p) => words.every((w) => `${p.title} ${p.text}`.toLowerCase().includes(w)));
  return [
    ...courses.map((c) => ({ group: "Courses", title: c.title + (c.city ? ` — ${c.city[0].toUpperCase()}${c.city.slice(1)}` : " — Online"), text: cut(c.description ?? ""), href: courseHref({ slug: c.slug, category: c.mode, city: c.city ?? undefined }) })),
    ...pages,
    ...resources.map((r) => ({ group: "Free resources", title: r.title, text: cut(r.description ?? ""), href: `/${r.category}/${r.slug}` })),
    ...posts.map((p) => ({ group: "Blog", title: p.title, text: cut(p.excerpt ?? ""), href: `/blog/${p.slug}` })),
    ...abroad.map((a) => ({ group: "Study abroad", title: a.title, text: cut(strip(a.summary)), href: `/study-abroad#${a.section}` })),
  ];
}
