import { requireAdmin } from "@/lib/auth/session";
import { createReview } from "../actions";
import { RowActions, StatusBadge, btn, field } from "@/components/admin/ui";

type Row = { id: string; author_name: string; rating: number; body: string; status: string };

export default async function ReviewsAdmin() {
  const { supabase } = await requireAdmin("/admin/reviews");
  const rows = ((await supabase.from("reviews").select("id, author_name, rating, body, status").order("created_at", { ascending: false })).data ?? []) as Row[];
  return (
    <>
      <h1 className="text-2xl font-bold">Reviews</h1>
      <p className="mt-1 text-sm text-slate-600">Add only genuine student reviews. The home page rating is the average of published reviews.</p>
      <form action={createReview} className="mt-6 grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-2">
        <input name="author_name" required placeholder="Student name" className={field} />
        <input name="rating" required type="number" min="1" max="5" placeholder="Rating 1-5" className={field} />
        <textarea name="body" required placeholder="Review text" className={`${field} sm:col-span-2`} />
        <label className="text-sm"><input type="checkbox" name="publish" /> Publish now</label>
        <button className={btn}>Add review</button>
      </form>
      <ul className="mt-6 space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{r.author_name} — {r.rating}/5 <StatusBadge status={r.status} /></p>
              <RowActions table="reviews" id={r.id} status={r.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600">{r.body}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
