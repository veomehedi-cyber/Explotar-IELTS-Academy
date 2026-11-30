// Shared styles and small pieces for the admin panel.
export const field =
  "min-h-tap w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100 disabled:bg-slate-50";
export const btn = "inline-flex min-h-tap items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60";
export const btnGhost = "inline-flex min-h-tap items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50";

const STATUS_COLORS: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-800",
  enrolled: "bg-emerald-100 text-emerald-800",
  active: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  new: "bg-sky-100 text-sky-800",
  contacted: "bg-violet-100 text-violet-800",
  qualified: "bg-indigo-100 text-indigo-800",
  pending: "bg-amber-100 text-amber-800",
  archived: "bg-slate-100 text-slate-600",
  closed: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[status] ?? "bg-slate-100 text-slate-700"}`}>{status}</span>;
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "error" | "info" }) {
  const c = tone === "ok" ? "bg-emerald-50 text-emerald-800" : tone === "error" ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-700";
  return <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm font-medium ${c}`}>{children}</p>;
}
