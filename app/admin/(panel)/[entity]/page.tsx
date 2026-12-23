import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { notFound } from "next/navigation";
import { ExternalLink, Plus, Search } from "lucide-react";
import { deleteEntity, setEntityStatus } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { btn, btnGhost, field, Notice, StatusBadge } from "@/components/admin/ui";
import { getEntity } from "@/lib/admin/entities";
import { cleanSearch } from "@/lib/admin/search";
import { requireAdmin } from "@/lib/auth/session";

const PAGE_SIZE = 50;

export default async function EntityList(
  props: {
    params: Promise<{ entity: string }>;
    searchParams: Promise<{ q?: string; status?: string; page?: string; saved?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const entity = getEntity(params.entity);
  if (!entity) notFound();
  const { supabase } = await requireAdmin(`/admin/${entity.key}`);

  const q = cleanSearch(searchParams.q);
  const status = entity.hasStatus && ["draft", "published", "archived"].includes(searchParams.status ?? "") ? searchParams.status! : "";
  const page = Math.max(1, Number(searchParams.page) || 1);

  let query = supabase.from(entity.table).select(entity.select, { count: "exact" })
    .order(entity.order.column, { ascending: entity.order.ascending, nullsFirst: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q && entity.search.length) query = query.or(entity.search.map((c) => `${c}.ilike.%${q}%`).join(","));
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Record<string, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const link = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q, status, page: undefined as number | undefined, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, String(v)));
    const s = p.toString();
    return `/admin/${entity.key}${s ? `?${s}` : ""}`;
  };

  return (
    <>
      {entity.portal && <MockAdminTabs />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{entity.label} <span className="text-base font-normal text-slate-500">({count ?? 0})</span></h1>
          {entity.description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{entity.description}</p>}
        </div>
        <Link href={`/admin/${entity.key}/new`} className={btn}><Plus size={16} aria-hidden /> New {entity.singular}</Link>
      </div>

      {searchParams.saved && <div className="mt-5"><Notice>Saved. The website updates within a few seconds.</Notice></div>}
      {error && <div className="mt-5"><Notice tone="error">Could not load the list: {error.message}</Notice></div>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {entity.search.length > 0 && (
          <form className="relative w-full max-w-xs" role="search">
            {status && <input type="hidden" name="status" value={status} />}
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input name="q" defaultValue={q} placeholder="Search…" aria-label={`Search ${entity.label.toLowerCase()}`} className={`${field} pl-9`} />
          </form>
        )}
        {entity.hasStatus && (
          <div className="flex flex-wrap gap-1.5 text-sm">
            {[["", "All"], ["published", "Published"], ["draft", "Drafts"], ["archived", "Archived"]].map(([v, l]) => (
              <Link key={v} href={link({ status: v })} aria-current={status === v ? "true" : undefined}
                className={`inline-flex min-h-tap items-center rounded-full px-4 font-semibold ${status === v ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                {l}
              </Link>
            ))}
          </div>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed p-10 text-center text-slate-500">
          {q || status ? "Nothing matches. Try another search or filter." : `No ${entity.label.toLowerCase()} yet.`}{" "}
          <Link href={`/admin/${entity.key}/new`} className="font-semibold text-primary">Add the first one</Link>
        </div>
      ) : (
        <>
        {/* Phones and tablets: one card per row. */}
        <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:hidden">
          {rows.map((r) => {
            const href = entity.publicHref?.(r);
            const [first, ...rest] = entity.columns;
            return (
              <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/admin/${entity.key}/${r.id}`} className="-my-2 inline-flex min-h-tap min-w-0 items-center font-semibold text-slate-900 hover:text-primary">
                    {first.value(r) ?? "—"}
                  </Link>
                  {entity.hasStatus && <StatusBadge status={r.status} />}
                </div>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                  {rest.map((c) => (
                    <div key={c.label} className="contents">
                      <dt className="text-slate-500">{c.label}</dt>
                      <dd className="min-w-0 break-words text-slate-700">{c.value(r) ?? "—"}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
                  <Link href={`/admin/${entity.key}/${r.id}`} className={`${btnGhost} min-h-tap px-4 text-sm`}>Edit</Link>
                  {entity.hasStatus && (
                    <form action={setEntityStatus}>
                      <input type="hidden" name="_entity" value={entity.key} />
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} />
                      <button className={`${btnGhost} min-h-tap px-4 text-sm`}>{r.status === "published" ? "Unpublish" : "Publish"}</button>
                    </form>
                  )}
                  {href && r.status === "published" && (
                    <a href={href} target="_blank" rel="noreferrer" className={`${btnGhost} min-h-tap px-4 text-sm`}>
                      <ExternalLink size={13} aria-hidden /> View
                    </a>
                  )}
                  <div className="ml-auto"><ConfirmDelete action={deleteEntity} hidden={{ _entity: entity.key, id: r.id }} what={`this ${entity.singular}`} /></div>
                </div>
              </li>
            );
          })}
        </ul>
        {/* Desktop: table. */}
        <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white lg:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {entity.columns.map((c) => <th key={c.label} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>)}
                {entity.hasStatus && <th scope="col" className="px-4 py-3 font-semibold">Status</th>}
                <th scope="col" className="px-4 py-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => {
                const href = entity.publicHref?.(r);
                return (
                  <tr key={r.id} className="align-middle hover:bg-slate-50/60">
                    {entity.columns.map((c, i) => (
                      <td key={c.label} className={`px-4 py-3 ${c.strong ? "font-semibold text-slate-900" : "text-slate-600"}`}>
                        {i === 0 ? <Link href={`/admin/${entity.key}/${r.id}`} className="hover:text-primary">{c.value(r) ?? "—"}</Link> : c.value(r) ?? "—"}
                      </td>
                    ))}
                    {entity.hasStatus && <td className="px-4 py-3"><StatusBadge status={r.status} /></td>}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {entity.hasStatus && (
                          <form action={setEntityStatus}>
                            <input type="hidden" name="_entity" value={entity.key} />
                            <input type="hidden" name="id" value={r.id} />
                            <input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} />
                            <button className={btnGhost}>{r.status === "published" ? "Unpublish" : "Publish"}</button>
                          </form>
                        )}
                        {href && r.status === "published" && (
                          <a href={href} target="_blank" rel="noreferrer" className={btnGhost} aria-label={`View ${entity.singular} on the website`}>
                            <ExternalLink size={13} aria-hidden /> View
                          </a>
                        )}
                        <Link href={`/admin/${entity.key}/${r.id}`} className={btnGhost}>Edit</Link>
                        <ConfirmDelete action={deleteEntity} hidden={{ _entity: entity.key, id: r.id }} what={`this ${entity.singular}`} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={link({ page: page - 1 })} className={btnGhost}>← Previous</Link>}
          <span className="text-slate-500">Page {page} of {pages}</span>
          {page < pages && <Link href={link({ page: page + 1 })} className={btnGhost}>Next →</Link>}
        </nav>
      )}
    </>
  );
}
