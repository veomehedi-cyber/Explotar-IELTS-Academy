// Public URL of a course. Kept in its own tiny module so browser code (e.g. the admin
// navigation) can use it without pulling in the server-side course loaders.

// The first online courses have their own page folders (/online-pte ...); newer ones live at /online/<slug>.
const LEGACY_ONLINE_PAGES = new Set(["online-private-batch", "online-pte", "online-spoken", "online-grammar"]);

export function courseHref(c: { category: "offline" | "online"; city?: string | null; slug: string }): string {
  if (c.category === "offline" && c.city) return `/${c.city}/${c.slug}`;
  return LEGACY_ONLINE_PAGES.has(c.slug) ? `/${c.slug}` : `/online/${c.slug}`;
}
