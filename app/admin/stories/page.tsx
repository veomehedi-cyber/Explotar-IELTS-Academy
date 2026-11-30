import { requireAdmin } from "@/lib/auth/session";
import { createStory } from "../actions";
import { RowActions, StatusBadge, btn, field } from "@/components/admin/ui";

type Row = { id: string; student_name: string; band_score: number; test_type: string; detail: string | null; status: string; is_featured: boolean };

export default async function StoriesAdmin() {
  const { supabase } = await requireAdmin("/admin/stories");
  const rows = ((await supabase.from("success_stories").select("id, student_name, band_score, test_type, detail, status, is_featured").order("created_at", { ascending: false })).data ?? []) as Row[];
  return (
    <>
      <h1 className="text-2xl font-bold">Success stories</h1>
      <p className="mt-1 text-sm text-slate-600">Only add real students who agreed to be shown. Published stories appear on the home page and /success-stories.</p>
      <form action={createStory} className="mt-6 grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-2">
        <input name="student_name" required placeholder="Student name" className={field} />
        <input name="band_score" required type="number" step="0.5" min="0" max="9" placeholder="Overall band (e.g. 7.5)" className={field} />
        <input name="test_type" placeholder="IELTS Academic" className={field} />
        <input name="photo_url" placeholder="Photo URL (optional)" className={field} />
        <textarea name="detail" placeholder="Short detail, e.g. L8.5 R8 W7 S7.5" className={`${field} sm:col-span-2`} />
        <label className="text-sm"><input type="checkbox" name="is_featured" /> Featured on home</label>
        <label className="text-sm"><input type="checkbox" name="publish" /> Publish now</label>
        <button className={`${btn} sm:col-span-2`}>Add story</button>
      </form>
      <ul className="mt-6 space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
            <div><p className="font-semibold">{r.student_name} — {r.band_score} <StatusBadge status={r.status} /></p><p className="text-sm text-slate-500">{r.test_type} {r.detail && `· ${r.detail}`}</p></div>
            <RowActions table="success_stories" id={r.id} status={r.status} />
          </li>
        ))}
      </ul>
    </>
  );
}
