// Dropdown choices for relation fields (course, batch, student), loaded with the admin's session.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Field } from "./fields";

type Opt = [string, string];
const cap = (s: string | null | undefined) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

export async function loadRelations(db: SupabaseClient, fields: Field[]): Promise<Record<string, Opt[]>> {
  const needed = new Set(fields.map((f) => f.relation).filter(Boolean) as string[]);
  const out: Record<string, Opt[]> = {};
  const jobs: Promise<void>[] = [];

  if (needed.has("courses")) {
    jobs.push((async () => {
      const { data } = await db.from("courses").select("id, title, city, status").order("sort_order");
      out.courses = (data ?? []).map((c) => [c.id, `${c.title}${c.city ? ` · ${cap(c.city)}` : " · Online"}${c.status !== "published" ? ` (${c.status})` : ""}`]);
    })());
  }
  if (needed.has("batches")) {
    jobs.push((async () => {
      const { data } = await db.from("batches").select("id, name, starts_on, status, courses(title, city)").order("starts_on", { ascending: false, nullsFirst: false });
      out.batches = ((data ?? []) as unknown as { id: string; name: string; starts_on: string | null; status: string; courses: { title: string; city: string | null } | null }[]).map((b) => [
        b.id,
        `${b.courses?.title ?? "Course"}${b.courses?.city ? ` · ${cap(b.courses.city)}` : ""} — ${b.name}${b.starts_on ? ` (${b.starts_on})` : ""}${b.status === "archived" ? " [archived]" : ""}`,
      ]);
    })());
  }
  if (needed.has("students")) {
    jobs.push((async () => {
      const { data } = await db.from("profiles").select("id, full_name, email, phone").order("full_name");
      out.students = (data ?? []).map((p) => [p.id, [p.full_name || "No name", p.email, p.phone].filter(Boolean).join(" · ")]);
    })());
  }
  await Promise.all(jobs);
  return out;
}
