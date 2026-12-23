import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { btnGhost, field, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { ADMISSION_STATUS, PAYMENT_METHODS } from "@/lib/content/admission";

export const dynamic = "force-dynamic";

type Row = {
  id: string; application_no: string; full_name: string; phone: string; course_title: string; batch_name: string | null;
  payment_method: string; payment_type: string; transaction_id: string | null; agent_last4: string | null;
  amount_paid: number | null; status: string; created_at: string;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });

export default async function AdmissionsPage(
  props: { searchParams: Promise<{ status?: string; q?: string; deleted?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/admissions");
  const status = searchParams.status && ADMISSION_STATUS[searchParams.status] ? searchParams.status : "";
  const q = (searchParams.q ?? "").trim();

  let query = supabase
    .from("admissions")
    .select("id, application_no, full_name, phone, course_title, batch_name, payment_method, payment_type, transaction_id, agent_last4, amount_paid, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  if (q) {
    const s = q.replace(/[%,()]/g, " ");
    query = query.or(`full_name.ilike.%${s}%,phone.ilike.%${s}%,application_no.ilike.%${s}%,transaction_id.ilike.%${s}%,email.ilike.%${s}%`);
  }
  const [{ data, error }, ...counts] = await Promise.all([
    query.returns<Row[]>(),
    ...Object.keys(ADMISSION_STATUS).map((s) => supabase.from("admissions").select("id", { count: "exact", head: true }).eq("status", s)),
  ]);
  const rows = data ?? [];
  const tabs: [string, string, number | null][] = [["", "All", null], ...Object.keys(ADMISSION_STATUS).map((s, i) => [s, ADMISSION_STATUS[s][0], counts[i].count ?? 0] as [string, string, number])];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admissions</h1>
          <p className="mt-1 text-sm text-slate-600">Online admission applications. Open one to see the payment screenshot and confirm it.</p>
        </div>
        <Link href="/admin/admission-settings" className={btnGhost}>Payment settings</Link>
      </div>
      {searchParams.deleted && <div className="mt-4"><Notice>Application deleted.</Notice></div>}
      {error && <div className="mt-4"><Notice tone="error">{error.message}</Notice></div>}

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map(([s, label, n]) => (
          <Link key={s || "all"} href={s ? `/admin/admissions?status=${s}` : "/admin/admissions"}
            className={`inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-sm font-semibold ${status === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            {label}{n != null && <span className={`rounded-full px-2 text-xs ${status === s ? "bg-white/20" : "bg-white"}`}>{n}</span>}
          </Link>
        ))}
      </div>
      <form className="mt-4 flex max-w-md gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Search name, phone, TrxID or application no." className={field} />
        <button className={btnGhost} aria-label="Search"><Search size={16} aria-hidden /></button>
      </form>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-slate-600">No applications{status || q ? " match this filter" : " yet"}.</p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {rows.map((r) => {
            const m = PAYMENT_METHODS.find((x) => x.id === r.payment_method);
            const [label, cls] = ADMISSION_STATUS[r.status] ?? [r.status, "bg-slate-100"];
            return (
              <li key={r.id}>
                <Link href={`/admin/admissions/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 hover:bg-slate-50">
                  <span className="w-28 shrink-0 font-mono text-sm font-bold text-slate-900">{r.application_no}</span>
                  <span className="min-w-[10rem] flex-1">
                    <span className="block font-semibold text-slate-900">{r.full_name}</span>
                    <span className="text-sm text-slate-500">{r.phone} · {r.course_title}{r.batch_name ? ` · ${r.batch_name}` : ""}</span>
                  </span>
                  <span className="flex items-center gap-2 text-sm text-slate-700">
                    {m && <Image src={m.logo} alt={m.name} width={52} height={24} className="h-6 w-auto" />}
                    <span>{r.amount_paid != null ? `৳${r.amount_paid.toLocaleString("en-IN")}` : "—"}</span>
                    <span className="font-mono text-xs text-slate-500">{r.payment_type === "agent" ? `Agent …${r.agent_last4}` : r.transaction_id}</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${cls}`}>{label}</span>
                  <span className="w-28 text-right text-xs text-slate-500">{fmt(r.created_at)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
