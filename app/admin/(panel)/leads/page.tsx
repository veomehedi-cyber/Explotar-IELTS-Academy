import { KeepForm } from "@/components/ui/keep-form";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { deleteLead, updateLead } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { LeadStatusSelect } from "@/components/admin/lead-status-select";
import { btnGhost, field } from "@/components/admin/ui";
import { filtersToQuery, LEAD_SOURCES, LEAD_STATUSES, leadQuery, readLeadFilters, type Lead } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth/session";

const PAGE_SIZE = 50;
const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });

export default async function LeadsPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/leads");
  const f = readLeadFilters(searchParams);
  const page = Math.max(1, Number(searchParams.page) || 1);

  const [{ data, count, error }, ...statusCounts] = await Promise.all([
    leadQuery(supabase, f, { count: true }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    ...LEAD_STATUSES.map((s) => supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", s)),
  ]);
  const leads = (data ?? []) as Lead[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const filtered = Boolean(f.q || f.status || f.source || f.from || f.to);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Leads <span className="text-base font-normal text-slate-500">({count ?? 0}{filtered ? " matching" : ""})</span></h1>
          <p className="mt-1 text-sm text-slate-600">Everyone who filled in the contact, counseling or study abroad booking form.</p>
        </div>
        <a href={`/admin/leads/export${filtersToQuery(f)}`} className="inline-flex min-h-tap items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50">
          <Download size={16} aria-hidden /> Export CSV{filtered ? " (filtered)" : ""}
        </a>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5 text-sm">
        <Link href={`/admin/leads${filtersToQuery({ ...f, status: "" })}`} className={`inline-flex min-h-tap items-center rounded-full px-4 font-semibold ${!f.status ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>All</Link>
        {LEAD_STATUSES.map((s, i) => (
          <Link key={s} href={`/admin/leads${filtersToQuery({ ...f, status: s })}`}
            className={`inline-flex min-h-tap items-center rounded-full px-4 font-semibold capitalize ${f.status === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            {s} <span className="opacity-60">{statusCounts[i].count ?? 0}</span>
          </Link>
        ))}
      </div>

      <form role="search" className="mt-4 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_160px_150px_150px_auto]">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input name="q" defaultValue={f.q} placeholder="Name, phone, email, message…" aria-label="Search leads" className={`${field} pl-9`} />
        </div>
        <select name="source" defaultValue={f.source} aria-label="Form" className={field}>
          <option value="">All forms</option>
          {LEAD_SOURCES.map((s) => <option key={s} value={s} className="capitalize">{s === "contact" ? "Contact form" : s === "study_abroad" ? "Study abroad booking" : "Counseling form"}</option>)}
        </select>
        <label className="grid grid-cols-[3rem_1fr] items-center gap-2 text-sm text-slate-600 lg:block">
          <span className="lg:sr-only">From</span>
          <input type="date" name="from" defaultValue={f.from} aria-label="From date" className={field} />
        </label>
        <label className="grid grid-cols-[3rem_1fr] items-center gap-2 text-sm text-slate-600 lg:block">
          <span className="lg:sr-only">To</span>
          <input type="date" name="to" defaultValue={f.to} aria-label="To date" className={field} />
        </label>
        <div className="flex gap-2">
          <button className="min-h-tap flex-1 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white sm:flex-none">Filter</button>
          {filtered && <Link href="/admin/leads" className={btnGhost}>Clear</Link>}
        </div>
      </form>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">Could not load leads: {error.message}</p>}

      {leads.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed p-10 text-center text-slate-500">{filtered ? "No leads match these filters." : "No leads yet."}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {leads.map((l) => (
            <li key={l.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-950">{l.full_name}</p>
                  <p className="mt-0.5 text-sm">
                    <a className="font-semibold text-primary" href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a>
                    {" · "}
                    <a className="text-primary" href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "880")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                    {l.email && <> · <a className="text-primary" href={`mailto:${l.email}`}>{l.email}</a></>}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {l.source === "contact" ? "Contact form" : l.source === "study_abroad" ? "Study abroad booking" : "Counseling form"} · {fmt(l.created_at)}
                    {l.city && ` · ${l.city}`}{l.interested_in && ` · Interested in: ${l.interested_in}`}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <LeadStatusSelect id={l.id} status={l.status} action={updateLead} />
                  <ConfirmDelete action={deleteLead} hidden={{ id: l.id }} what={`the lead from ${l.full_name}`} />
                </div>
              </div>
              {l.message && <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{l.message}</p>}
              <KeepForm action={updateLead} className="mt-3 flex gap-2">
                <input type="hidden" name="id" value={l.id} />
                <input name="admin_notes" defaultValue={l.admin_notes ?? ""} placeholder="Private notes (e.g. called on Monday, will visit Saturday)" aria-label={`Notes for ${l.full_name}`} className={field} />
                <button className={btnGhost}>Save note</button>
              </KeepForm>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={`/admin/leads${filtersToQuery(f, { page: page - 1 })}`} className={btnGhost}>← Previous</Link>}
          <span className="text-slate-500">Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/leads${filtersToQuery(f, { page: page + 1 })}`} className={btnGhost}>Next →</Link>}
        </nav>
      )}
    </>
  );
}
