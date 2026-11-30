import { requireAdmin } from "@/lib/auth/session";
import { RowActions, StatusBadge } from "@/components/admin/ui";

type Row = { id: string; title: string; status: string; sub: string };

export default async function ContentAdmin() {
  const { supabase } = await requireAdmin("/admin/content");
  const [c, r] = await Promise.all([
    supabase.from("courses").select("id, title, status, mode, city").order("sort_order"),
    supabase.from("resources").select("id, title, status, category").order("created_at", { ascending: false }),
  ]);
  const courses: Row[] = (c.data ?? []).map((x) => ({ id: x.id, title: x.title, status: x.status, sub: [x.mode, x.city].filter(Boolean).join(" · ") }));
  const resources: Row[] = (r.data ?? []).map((x) => ({ id: x.id, title: x.title, status: x.status, sub: x.category }));
  const list = (title: string, table: string, rows: Row[]) => (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-3 space-y-3">
        {rows.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
            <p className="font-semibold">{x.title} <StatusBadge status={x.status} /> <span className="text-xs font-normal text-slate-500">{x.sub}</span></p>
            <RowActions table={table} id={x.id} status={x.status} />
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <>
      <h1 className="text-2xl font-bold">Courses & resources</h1>
      <p className="mt-1 text-sm text-slate-600">Publish or hide items. Detailed course edits can be made in the Supabase table editor.</p>
      {list("Courses", "courses", courses)}
      {list("Resources", "resources", resources)}
    </>
  );
}
