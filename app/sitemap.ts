import type { MetadataRoute } from "next";
import { courseHref, getCourses } from "@/lib/content/courses";
import { load } from "@/lib/content/db";
import { site } from "@/lib/site";

export const revalidate = 3600;

// Most important pages first; higher priority = more important to us.
const priority: Record<string, number> = {
  "/": 1, "/ielts-coaching-sreemangal": 0.95, "/courses": 0.9, "/admission": 0.9, "/mock-test": 0.9,
  "/offline-batch": 0.8, "/study-abroad": 0.8, "/tools": 0.7, "/blog": 0.7, "/contact": 0.7, "/about": 0.6,
};

const staticPaths = [
  "/", "/ielts-coaching-sreemangal", "/about", "/philosophy", "/success-stories", "/british-council-test-venue", "/best-ielts-teacher-in-bangladesh",
  "/contact", "/privacy-policy", "/terms", "/social-links", "/tools", "/free-assessment", "/courses", "/blog",
  "/admission", "/mock-test", "/reading", "/listening", "/writing", "/speaking", "/others", "/tools/band-score-calculator", "/tools/vocabulary", "/tools/typing-practice", "/study-abroad",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, posts, resources] = await Promise.all([
    getCourses(),
    load<{ slug: string; updated_at: string }[]>("sitemap:posts", (db) => db.from("blog_posts").select("slug, updated_at").eq("status", "published"), []),
    load<{ slug: string; category: string; updated_at: string }[]>("sitemap:resources", (db) => db.from("resources").select("slug, category, updated_at").eq("status", "published"), []),
  ]);
  const now = new Date();
  const entry = (path: string, lastModified?: string, fallbackPriority = 0.6): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: lastModified ? new Date(lastModified) : now,
    changeFrequency: path === "/" || path === "/blog" ? "daily" : "weekly",
    priority: priority[path] ?? fallbackPriority,
  });
  const all = [
    ...staticPaths.map((p) => entry(p)),
    ...courses.map((c) => entry(courseHref(c), undefined, 0.85)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.updated_at)),
    ...resources.map((r) => entry(`/${r.category}/${r.slug}`, r.updated_at)),
    // Individual mock tests need a login and are noindex, so they are not listed.
  ];
  // One entry per URL.
  return all.filter((e, i) => all.findIndex((x) => x.url === e.url) === i);
}
