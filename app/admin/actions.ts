"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";

// Every action re-checks that the caller is an admin, and runs with the caller's own session,
// so Row Level Security in the database is a second lock.
const TABLES = ["leads", "success_stories", "reviews", "blog_posts", "resources", "courses"] as const;
type Table = (typeof TABLES)[number];
const STATUSES = ["draft", "published", "archived"];
const LEAD_STATUSES = ["new", "contacted", "qualified", "enrolled", "closed"];

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const table = (f: FormData): Table => {
  const t = text(f, "table");
  if (!(TABLES as readonly string[]).includes(t)) throw new Error("Bad table");
  return t as Table;
};

function refresh() {
  for (const p of ["/admin", "/admin/leads", "/admin/stories", "/admin/reviews", "/admin/posts", "/admin/content", "/", "/success-stories", "/blog", "/courses"]) revalidatePath(p);
  revalidatePath("/", "layout");
}

export async function setStatus(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const t = table(f);
  const status = text(f, "status");
  if (!(t === "leads" ? LEAD_STATUSES : STATUSES).includes(status)) throw new Error("Bad status");
  const patch: Record<string, unknown> = { status };
  if (status === "published" && (t === "blog_posts" || t === "resources")) patch.published_at = new Date().toISOString();
  const { error } = await supabase.from(t).update(patch).eq("id", text(f, "id"));
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteRow(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from(table(f)).delete().eq("id", text(f, "id"));
  if (error) throw new Error(error.message);
  refresh();
}

export async function saveLeadNotes(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("leads").update({ admin_notes: text(f, "admin_notes") || null }).eq("id", text(f, "id"));
  if (error) throw new Error(error.message);
  refresh();
}

export async function createStory(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const band = Number(text(f, "band_score"));
  if (!text(f, "student_name") || !(band >= 0 && band <= 9)) throw new Error("Name and a band score 0-9 are required");
  const { error } = await supabase.from("success_stories").insert({
    student_name: text(f, "student_name"),
    band_score: band,
    test_type: text(f, "test_type") || "IELTS Academic",
    detail: text(f, "detail") || null,
    photo_url: text(f, "photo_url") || null,
    is_featured: f.get("is_featured") === "on",
    status: f.get("publish") === "on" ? "published" : "draft",
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function createReview(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const rating = Number(text(f, "rating"));
  if (!text(f, "author_name") || !text(f, "body") || !(rating >= 1 && rating <= 5)) throw new Error("Name, review text and rating 1-5 are required");
  const { error } = await supabase.from("reviews").insert({
    author_name: text(f, "author_name"),
    rating,
    body: text(f, "body"),
    status: f.get("publish") === "on" ? "published" : "draft",
  });
  if (error) throw new Error(error.message);
  refresh();
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export async function createPost(f: FormData): Promise<void> {
  const { supabase, profile } = await requireAdmin();
  const title = text(f, "title");
  const slug = slugify(text(f, "slug") || title);
  if (!title || !slug || !text(f, "content")) throw new Error("Title and content are required");
  const published = f.get("publish") === "on";
  const words = text(f, "content").split(/\s+/).length;
  const { error } = await supabase.from("blog_posts").insert({
    slug,
    title,
    excerpt: text(f, "excerpt") || null,
    content: text(f, "content"),
    author_name: profile?.full_name || "Explotar IELTS Academy",
    tags: text(f, "tags").split(",").map((t) => t.trim()).filter(Boolean),
    reading_minutes: Math.max(1, Math.round(words / 200)),
    status: published ? "published" : "draft",
    published_at: published ? new Date().toISOString() : null,
  });
  if (error) throw new Error(error.message);
  refresh();
}
