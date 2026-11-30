// Success stories and reviews, loaded from Supabase.
import { load } from "./db";

export type Story = {
  id: string;
  name: string;
  score: number; // overall band
  detail: string;
  image?: string;
};

type StoryRow = {
  id: string;
  student_name: string;
  band_score: number | string;
  test_type: "academic" | "general" | null;
  detail: string | null;
  photo_url: string | null;
};

const COLUMNS = "id, student_name, band_score, test_type, detail, photo_url";

function toStory(r: StoryRow): Story {
  const fallback = r.test_type === "general" ? "Overall IELTS · General Training" : "Overall IELTS · Academic";
  return {
    id: r.id,
    name: r.student_name,
    score: Number(r.band_score),
    detail: r.detail || fallback,
    image: r.photo_url || undefined,
  };
}

/** All published results, highest band first within the manual `sort_order`. */
export async function getStories(): Promise<Story[]> {
  const rows = await load<StoryRow[]>(
    "success_stories",
    (db) =>
      db
        .from("success_stories")
        .select(COLUMNS)
        .eq("status", "published")
        .order("sort_order")
        .order("band_score", { ascending: false }),
    []
  );
  return rows.map(toStory);
}

/** Featured results for the home page (falls back to the top results when none are featured). */
export async function getFeaturedStories(limit = 3): Promise<Story[]> {
  const rows = await load<(StoryRow & { is_featured: boolean })[]>(
    "success_stories:featured",
    (db) =>
      db
        .from("success_stories")
        .select(`${COLUMNS}, is_featured`)
        .eq("status", "published")
        .order("is_featured", { ascending: false })
        .order("sort_order")
        .order("band_score", { ascending: false })
        .limit(limit),
    []
  );
  return rows.map(toStory);
}

export type Review = { id: string; name: string; text: string; rating: number };

export async function getReviews(limit = 12): Promise<{ items: Review[]; average: number | null }> {
  const rows = await load<{ id: string; author_name: string; body: string; rating: number }[]>(
    "reviews",
    (db) =>
      db
        .from("reviews")
        .select("id, author_name, body, rating")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(limit),
    []
  );
  const items = rows.map((r) => ({ id: r.id, name: r.author_name, text: r.body, rating: r.rating }));
  const average = items.length ? Math.round((items.reduce((s, r) => s + r.rating, 0) / items.length) * 10) / 10 : null;
  return { items, average };
}
