// Blog posts, loaded from Supabase.
import { formatDate, load } from "./db";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readingTime: number;
  tags: string[];
  content: string[]; // paragraphs
};

type Row = {
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  author_name: string | null;
  tags: string[] | null;
  reading_minutes: number | null;
  published_at: string | null;
};

const COLUMNS = "slug, title, excerpt, content, author_name, tags, reading_minutes, published_at";

function toPost(r: Row): BlogPost {
  const paragraphs = r.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const words = r.content.split(/\s+/).filter(Boolean).length;
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    author: r.author_name || "Explotar IELTS Team",
    date: r.published_at ? formatDate(r.published_at) : "",
    readingTime: r.reading_minutes ?? Math.max(1, Math.round(words / 200)),
    tags: r.tags ?? [],
    content: paragraphs,
  };
}

export async function getPosts(): Promise<BlogPost[]> {
  const rows = await load<Row[]>(
    "blog",
    (db) =>
      db
        .from("blog_posts")
        .select(COLUMNS)
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false }),
    []
  );
  return rows.map(toPost);
}

export async function getPost(slug: string): Promise<{ post: BlogPost; related: BlogPost[] } | null> {
  const posts = await getPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  return { post, related: posts.filter((p) => p.slug !== slug).slice(0, 2) };
}
