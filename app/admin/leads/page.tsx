import { requireAdmin } from "@/lib/auth/session";
import { saveLeadNotes, setStatus } from "../actions";
import { DeleteButton, StatusBadge, field } from "@/components/admin/ui";

type Lead = { id: string; source: string; full_name: string; phone: string; email: string | null; interested_in: string | null; message: string | null; status: string; admin_notes: string | null; created_at: string };
const STATUSES = ["new", "contacted", "qualified", "enrolled", "closed"];

export default async function LeadsPage({ searchParams }: { searchParams: { status?: string } }) {
  const { supabase } = await requireAdmin("/admin/leads");
  let q = supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(200);
  if (searchParams.status && STATUSES.includes(searchParams.status)) q = q.eq("status", searchParams.status);
  const leads = ((await q).data ?? []) as Lead[];
  return (
    <>
      <h1 className="text-2xl font-bold">Leads ({leads.length})</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <a href="/admin/leads" className="rounded-full border px-3 py-1">All</a>
        {STATUSES.map((s) => (<a key={s} href={`/admin/leads?status=${s}`} className="rounded-full border px-3 py-1">{s}</a>))}
      </div>
      <ul className="mt-6 space-y-4">
        {leads.length === 0 && <li className="rounded-2xl border border-dashed p-8 text-center text-slate-500">No leads yet.</li>}
        {leads.map((l) => (
          <li key={l.id} className="rounded-2xl border bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{l.full_name} <StatusBadge status={l.status} /></p>
                <p className="text-sm text-slate-600">
                  <a className="text-primary" href={`tel:${l.phone}`}>{l.phone}</a>
                  {l.email && <> · <a className="text-primary" href={`mailto:${l.email}`}>{l.email}</a></>}
                </p>
                <p className="mt-1 text-xs text-slate-500">{l.source} · {new Date(l.created_at).toLocaleString("en-GB")} {l.interested_in && `· ${l.interested_in}`}</p>
              </div>
              <div className="flex items-center gap-2">
                <form action={setStatus} className="flex gap-2">
                  <input type="hidden" name="table" value="leads" />
                  <input type="hidden" name="id" value={l.id} />
                  <select name="status" defaultValue={l.status} className={field} aria-label="Lead status">
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button className="rounded-full border px-3 py-1 text-xs font-semibold">Update</button>
                </form>
                <DeleteButton table="leads" id={l.id} />
              </div>
            </div>
            {l.message && <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm">{l.message}</p>}
            <form action={saveLeadNotes} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={l.id} />
              <input name="admin_notes" defaultValue={l.admin_notes ?? ""} placeholder="Private notes" className={field} />
              <button className="rounded-full border px-3 py-1 text-xs font-semibold">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
