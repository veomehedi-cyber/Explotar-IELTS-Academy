import Link from "next/link";
import { FileUp, Pencil, Plus, Send } from "lucide-react";
import { publishPortalItem, unpublishPortalItem } from "@/app/admin/publish-actions";

/** Dashed "Add new …" tile shown to admins in portal edit mode. */
export function AddTile({ href, label, sub, className = "" }: { href: string; label: string; sub?: string; className?: string }) {
  return (
    <Link href={href} className={`group flex min-h-[88px] items-center gap-3 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-4 text-indigo-900 transition hover:border-indigo-500 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-200 ${className}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition group-hover:scale-105"><Plus size={20} aria-hidden /></span>
      <span className="min-w-0"><span className="block font-bold">{label}</span>{sub && <span className="block text-sm text-indigo-700/80 dark:text-indigo-300/80">{sub}</span>}</span>
    </Link>
  );
}

/** Small pill buttons for the admin toolbar rows. */
export function AdminButton({ href, children, tone = "indigo" }: { href: string; children: React.ReactNode; tone?: "indigo" | "white" }) {
  return (
    <Link href={href} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold shadow-sm transition ${tone === "indigo" ? "bg-indigo-600 text-white hover:bg-indigo-700" : "border border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
      {children}
    </Link>
  );
}
export const AddIcon = () => <Plus size={15} aria-hidden />;
export const PdfIcon = () => <FileUp size={15} aria-hidden />;

/** Edit pencil placed on a card's corner. */
export function EditPill({ href, label = "Edit", className = "" }: { href: string; label?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-flex min-h-8 items-center gap-1 rounded-full bg-slate-900/85 px-3 text-xs font-bold text-white shadow-md backdrop-blur transition hover:bg-indigo-600 ${className}`}>
      <Pencil size={12} aria-hidden /> {label}
    </Link>
  );
}

export function DraftBadge({ status }: { status?: string | null }) {
  if (!status || status === "published") return null;
  return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-800">{status}</span>;
}

/** The admin toolbar row at the top of a portal section. */
export function AdminRow({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-200 bg-white/70 p-2.5 dark:border-indigo-900 dark:bg-slate-900/60">
      <span className="inline-flex items-center gap-1.5 px-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300"><Pencil size={12} aria-hidden /> Admin</span>
      {children}
      {note && <span className="text-xs text-slate-500">{note}</span>}
    </div>
  );
}

/** Publish a draft straight from the portal. If something is missing the admin lands on the editor with it marked red. */
export function PublishButton({ kind, id, back, className = "" }: { kind: "set" | "mock"; id: string; back: string; className?: string }) {
  return (
    <form action={publishPortalItem} className={className}>
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={back} />
      <button className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-600 px-3 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700">
        <Send size={12} aria-hidden /> Publish
      </button>
    </form>
  );
}

/** Admin features that are not built yet. */
export function ComingSoon({ what }: { what: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-800">Coming soon</span>
      {what}
    </div>
  );
}

/** Move a live item back to draft, staying on the same portal page. */
export function DraftButton({ kind, id, back }: { kind: "set" | "mock"; id: string; back: string }) {
  return (
    <form action={unpublishPortalItem}>
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={back} />
      <button className="inline-flex min-h-8 items-center rounded-full bg-slate-900/85 px-3 text-xs font-bold text-white shadow-md backdrop-blur transition hover:bg-slate-700">Move to draft</button>
    </form>
  );
}
