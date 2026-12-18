// Free learning resources, loaded from Supabase.
import { formatDate, load } from "./db";

export type ResourceCategory = "reading" | "listening" | "writing" | "speaking" | "others";
export type Resource = {
  slug: string;
  category: ResourceCategory;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  filter: string;
  content: string[];
  pdfUrl: string | null;
  youtubeUrl: string | null;
  publishedAt: string;
};

export const resourceCategories: ResourceCategory[] = ["reading", "listening", "writing", "speaking", "others"];

// Preferred filter order per category. Any extra `filter_label` found in the database is appended.
const presetFilters: Record<ResourceCategory, string[]> = {
  reading: ["Academic", "General"],
  listening: ["Section 1", "Section 2", "Section 3", "Section 4", "Map"],
  writing: ["Task 1", "Task 2"],
  speaking: ["Part 1", "Part 2", "Part 3"],
  others: ["Vocabulary", "Grammar", "Study"],
};

type Row = {
  slug: string;
  category: ResourceCategory;
  title: string;
  description: string | null;
  difficulty: "beginner" | "intermediate" | "advanced";
  filter_label: string | null;
  tags: string[] | null;
  content: string[] | null;
  pdf_url: string | null;
  youtube_url: string | null;
  published_at: string | null;
};

const label = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

function toResource(r: Row): Resource {
  return {
    slug: r.slug,
    category: r.category,
    title: r.title,
    description: r.description ?? "",
    difficulty: label[r.difficulty],
    tags: r.tags ?? [],
    filter: r.filter_label ?? "",
    content: r.content ?? [],
    pdfUrl: r.pdf_url,
    youtubeUrl: r.youtube_url,
    publishedAt: r.published_at ? formatDate(r.published_at) : "",
  };
}

const COLUMNS = "slug, category, title, description, difficulty, filter_label, tags, content, pdf_url, youtube_url, published_at";

/** Published resources of one category, newest first. */
export async function getResources(category: ResourceCategory): Promise<Resource[]> {
  const rows = await load<Row[]>(
    `resources:${category}`,
    (db) =>
      db
        .from("resources")
        .select(COLUMNS)
        .eq("status", "published")
        .eq("category", category)
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("title"),
    []
  );
  return rows.map(toResource);
}

/** One resource plus its neighbours in the same category (for the previous / next links). */
export async function getResource(category: ResourceCategory, slug: string) {
  const list = await getResources(category);
  const i = list.findIndex((x) => x.slug === slug);
  if (i === -1) return null;
  return { item: list[i], prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}

export function filtersFor(category: ResourceCategory, items: Resource[]): string[] {
  const preset = presetFilters[category];
  const extra = Array.from(new Set(items.map((x) => x.filter).filter((f) => f && !preset.includes(f))));
  return [...preset, ...extra];
}
