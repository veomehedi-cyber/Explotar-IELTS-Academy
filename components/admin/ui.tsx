import { deleteRow, setStatus } from "@/app/admin/actions";

export const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary";
export const btn = "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700";

export function StatusBadge({ status }: { status: string }) {
  const color =
    status === "published" || status === "enrolled" ? "bg-emerald-100 text-emerald-800" : status === "draft" || status === "new" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>{status}</span>;
}

/** Publish / unpublish / delete buttons for one row. */
export function RowActions({ table, id, status }: { table: string; id: string; status: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={setStatus}>
        <input type="hidden" name="table" value={table} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={status === "published" ? "draft" : "published"} />
        <button className="rounded-full border px-3 py-1 text-xs font-semibold hover:bg-slate-50">{status === "published" ? "Unpublish" : "Publish"}</button>
      </form>
      <DeleteButton table={table} id={id} />
    </div>
  );
}

export function DeleteButton({ table, id }: { table: string; id: string }) {
  return (
    <form action={deleteRow}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
    </form>
  );
}
