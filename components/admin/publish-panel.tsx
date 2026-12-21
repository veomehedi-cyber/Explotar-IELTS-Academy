import Link from "next/link";
import { AlertCircle, CheckCircle2, Globe2, Send } from "lucide-react";
import { publishPortalItem, unpublishPortalItem } from "@/app/admin/publish-actions";
import type { PublishIssue } from "@/lib/portal/publish-check";

/** Top of a practice set / portal mock test editor: is it live, and what is still missing (in red). */
export function PublishPanel({ kind, id, status, issues, flash }: { kind: "set" | "mock"; id: string; status: string; issues: PublishIssue[]; flash?: string }) {
  const live = status === "published";
  const hidden = <><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /></>;
  if (live) {
    return (
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
        <Globe2 size={22} className="shrink-0" aria-hidden />
        <p className="min-w-0 flex-1"><b>Published — live on the website.</b> {flash === "done" && "Students can see it now."}</p>
        <form action={unpublishPortalItem}>{hidden}
          <button className="inline-flex min-h-10 items-center rounded-full border border-emerald-300 bg-white px-4 text-sm font-semibold hover:border-emerald-500">Move to draft</button>
        </form>
      </div>
    );
  }
  return (
    <div className={`mb-6 rounded-2xl border p-4 ${issues.length ? "border-rose-200 bg-rose-50" : "border-indigo-200 bg-indigo-50"}`}>
      <div className="flex flex-wrap items-center gap-3">
        {issues.length ? <AlertCircle size={22} className="shrink-0 text-rose-600" aria-hidden /> : <CheckCircle2 size={22} className="shrink-0 text-emerald-600" aria-hidden />}
        <p className="min-w-0 flex-1">
          <b className={issues.length ? "text-rose-800" : "text-indigo-950"}>
            {issues.length ? `Draft — ${issues.length} thing${issues.length === 1 ? "" : "s"} to fill in before publishing` : "Draft — everything is filled in. Ready to publish."}
          </b>
          {flash === "blocked" && <span className="block text-sm text-rose-700">It was saved, but not published yet. Fix the red items below, then press Publish.</span>}
          {flash === "draft" && <span className="block text-sm text-slate-600">Moved to draft. Students can&apos;t see it now.</span>}
        </p>
        <form action={publishPortalItem}>{hidden}
          <button className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 font-semibold text-white shadow-sm ${issues.length ? "bg-slate-400 hover:bg-slate-500" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            <Send size={16} aria-hidden /> Publish
          </button>
        </form>
      </div>
      {issues.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-t border-rose-200 pt-3">
          {issues.map((i, n) => (
            <li key={n} className="flex items-start gap-2 text-sm text-rose-800">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white" aria-hidden>!</span>
              {i.href || i.field ? <Link href={i.href ?? `#field-${i.field}`} className="font-semibold underline decoration-rose-300 underline-offset-2 hover:decoration-rose-600">{i.text}</Link> : <span className="font-semibold">{i.text}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
