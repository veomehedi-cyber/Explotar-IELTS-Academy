import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { Search } from "lucide-react";
import { setStudentApproval } from "@/app/admin/students-actions";
import { btnGhost, field, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { accessLabel, hasAccess } from "@/lib/portal/access";

export const dynamic = "force-dynamic";

type Row = {
  id: string; full_name: string | null; email: string | null; phone: string | null;
  district: string | null; upazila: string | null; is_approved: boolean; created_at: string;
  role: string; status: string; access_expires_at: string | null; student_code: string | null;
};

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

export default async function StudentsPage(
  props: { searchParams: Promise<{ q?: string; show?: string; done?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/students");
  const q = (searchParams.q ?? "").trim();
  const show = searchParams.show === "approved" || searchParams.show === "waiting" ? searchParams.show : "";

  let query = supabase.from("profiles").select("id, full_name, email, phone, district, upazila, is_approved, created_at, role, status, access_expires_at, student_code")
    .in("role", ["student", "teacher"]).order("created_at", { ascending: false }).limit(300);
  if (show) query = query.eq("is_approved", show === "approved");
  if (q) {
    const s = q.replace(/[%,()]/g, " ");
    query = query.or(`full_name.ilike.%${s}%,email.ilike.%${s}%,phone.ilike.%${s}%,student_code.ilike.%${s}%`);
  }
  const [{ data, error }, { data: progress }, approvedCount, waitingCount] = await Promise.all([
    query.returns<Row[]>(),
    supabase.from("practice_progress").select("user_id"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("is_approved", true),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("is_approved", false),
  ]);
  const doneBy = new Map<string, number>();
  for (const p of progress ?? []) doneBy.set(p.user_id, (doneBy.get(p.user_id) ?? 0) + 1);
  const rows = data ?? [];
  const tabs: [string, string, number | null][] = [["", "All", null], ["approved", "Approved", approvedCount.count ?? 0], ["waiting", "Not approved", waitingCount.count ?? 0]];

  return (
    <>
      <MockAdminTabs />
      <div>
        <h1 className="text-2xl font-bold">Students</h1>
        <p className="mt-1 text-sm text-slate-600">
          Approved students can open the Practice library (96 Cambridge IELTS Listening &amp; Reading tests) in their dashboard.
          Students are approved automatically when you use &ldquo;Verify &amp; enroll&rdquo; on their admission.
        </p>
      </div>
      {error && <div className="mt-4"><Notice tone="error">{error.message}</Notice></div>}
      {searchParams.done && <div className="mt-4"><Notice>{searchParams.done === "approved" ? "Approved. The student can now open the Practice library." : "Access removed."}</Notice></div>}

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map(([s, label, n]) => (
          <Link key={s || "all"} href={s ? `/admin/students?show=${s}` : "/admin/students"}
            className={`inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-sm font-semibold ${show === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            {label}{n != null && <span className={`rounded-full px-2 text-xs ${show === s ? "bg-white/20" : "bg-white"}`}>{n}</span>}
          </Link>
        ))}
      </div>
      <form className="mt-4 flex max-w-md gap-2">
        {show && <input type="hidden" name="show" value={show} />}
        <input name="q" defaultValue={q} placeholder="Search name, email, phone or student ID" className={field} />
        <button className={btnGhost} aria-label="Search"><Search size={16} aria-hidden /></button>
      </form>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-slate-600">No students{q || show ? " match this filter" : " yet"}.</p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold text-slate-900">{r.full_name || "No name yet"}</p>
                <p className="text-sm text-slate-500">{[r.email, r.phone, [r.upazila, r.district].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</p>
                <p className="text-xs text-slate-400">Joined {fmt(r.created_at)} · {doneBy.get(r.id) ?? 0} practice tests done</p>
                <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
                  {r.student_code && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-700">{r.student_code}</span>}
                  {r.role === "teacher" && <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-semibold text-indigo-700">Teacher</span>}
                  <span className={`rounded px-1.5 py-0.5 font-semibold ${hasAccess(r.status, r.access_expires_at) ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-rose-700"}`}>Portal: {accessLabel(r.status, r.access_expires_at)}</span>
                </p>
              </div>
              <Link href={`/admin/students/${r.id}`} className={btnGhost}>Manage access</Link>
              {r.is_approved ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">Approved</span>
              ) : (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Not approved</span>
              )}
              <form action={setStudentApproval}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="approved" value={r.is_approved ? "0" : "1"} />
                <input type="hidden" name="back" value={`/admin/students?${new URLSearchParams({ ...(q ? { q } : {}), ...(show ? { show } : {}) }).toString()}`} />
                <button className={r.is_approved
                  ? "min-h-tap rounded-full border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  : "min-h-tap rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"}>
                  {r.is_approved ? "Remove access" : "Approve"}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
