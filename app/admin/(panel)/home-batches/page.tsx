import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { HomeBatchForm } from "@/components/admin/home-batch-form";
import { btn, btnGhost, Notice, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getHomeBatchSection } from "@/lib/content/settings";

export const dynamic = "force-dynamic";

type Row = {
  id: string; name: string; starts_on: string | null; schedule: string | null; class_time: string | null;
  status: string; show_on_home: boolean; courses: { title: string; mode: string } | null;
};

const fmt = (d: string | null) =>
  d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "No date";

export default async function HomeBatchesAdmin(props: { searchParams: Promise<{ saved?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/home-batches");
  const [settings, { data }] = await Promise.all([
    getHomeBatchSection(),
    supabase
      .from("batches")
      .select("id, name, starts_on, schedule, class_time, status, show_on_home, courses(title, mode)")
      .eq("show_on_home", true)
      .order("starts_on", { ascending: true })
      .returns<Row[]>(),
  ]);
  const rows = data ?? [];
  const today = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
  const live = rows.filter((r) => r.status === "published" && r.starts_on && r.starts_on >= today).slice(0, 3).map((r) => r.id);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Home batch section</h1>
          <p className="mt-1 text-sm text-slate-600">The red &ldquo;upcoming batch schedule&rdquo; box on the home page.</p>
        </div>
        <Link href="/" target="_blank" className={btnGhost}><ExternalLink size={15} aria-hidden /> View home page</Link>
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Batches in this section</h2>
          <Link href="/admin/batches/new" className={btn}><Plus size={16} aria-hidden /> Add a batch</Link>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          Up to 3 upcoming, published batches with &ldquo;Show in the home page batch schedule&rdquo; ticked appear, soonest first.
          Past batches drop off automatically.
        </p>
        {rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-6 text-sm text-slate-600">
            No batches are marked for the home page yet. Add a batch and tick &ldquo;Show in the home page batch schedule&rdquo;.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{r.name}</p>
                  <p className="text-sm text-slate-500">
                    {fmt(r.starts_on)}{r.schedule ? ` · ${r.schedule}` : ""}{r.class_time ? ` · ${r.class_time}` : ""}
                    {r.courses ? ` · ${r.courses.mode === "online" ? "Online" : "Offline"}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {live.includes(r.id) ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">On home page</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                      {r.status !== "published" ? "Not published" : r.starts_on && r.starts_on < today ? "Date passed" : "Waiting (more than 3)"}
                    </span>
                  )}
                  <StatusBadge status={r.status} />
                  <Link href={`/admin/batches/${r.id}`} className={btnGhost}><Pencil size={14} aria-hidden /> Edit</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Section text</h2>
        {searchParams.saved && (
          <div className="mb-4">
            <Notice>{searchParams.saved === "reset" ? "Texts reset to the original wording." : "Saved. The home page shows the new text now."}</Notice>
          </div>
        )}
        <HomeBatchForm key={searchParams.saved ?? "form"} value={settings} />
      </section>
    </div>
  );
}
