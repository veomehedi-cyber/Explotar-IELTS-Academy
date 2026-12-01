// Public URL of a course. Kept in its own tiny module so browser code (e.g. the admin
// navigation) can use it without pulling in the server-side course loaders.


export function courseHref(c: { category: "offline" | "online"; city?: string | null; slug: string }): string {
  if (c.category === "offline" && c.city) return `/${c.city}/${c.slug}`;
  return `/online/${c.slug}`;
}
