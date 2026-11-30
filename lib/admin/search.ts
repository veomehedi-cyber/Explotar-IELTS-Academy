/** Characters with a meaning in PostgREST filters are removed from admin search text. */
export const cleanSearch = (q: string | null | undefined) => (q ?? "").replace(/[,()%*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
