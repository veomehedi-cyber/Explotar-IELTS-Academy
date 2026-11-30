import type { MetadataRoute } from "next";
import { courseHref, getCourses } from "@/lib/content/courses";
import { load } from "@/lib/content/db";
import { site } from "@/lib/site";

export const revalidate = 3600;

const staticPaths = [
  "/", "/about", "/philosophy", "/success-stories", "/british-council-test-venue", "/best-ielts-teacher-in-bangladesh",
  "/contact", "/privacy-policy", "/terms", "/social-links", "/tools", "/free-assessment", "/courses", "/blog",
  "/admission", "/mock-test", "/reading", "/listening", "/writing", "/speaking", "/others",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, posts, resources, tests] = await Promise.all([
    getCourses(),
    load<{ slug: string; updated_at: string }[]>("sitemap:posts", (db) => db.from("blog_posts").select("slug, updated_at").eq("status", "published"), []),
    load<{ slug: string; category: string; updated_at: string }[]>("sitemap:resources", (db) => db.from("resources").select("slug, category, updated_at").eq("status", "published"), []),
    load<{ slug: string; updated_at: string }[]>("sitemap:tests", (db) => db.from("mock_tests").select("slug, updated_at").eq("status", "published"), []),
  ]);
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
  });
  return [
    ...staticPaths.map((p) => entry(p)),
    ...courses.map((c) => entry(courseHref(c))),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.updated_at)),
    ...resources.map((r) => entry(`/${r.category}/${r.slug}`, r.updated_at)),
    ...tests.map((t) => entry(`/mock-test/${t.slug}`, t.updated_at)),
  ];
}
