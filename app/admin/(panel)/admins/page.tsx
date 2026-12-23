import { removeAdmin, resetTwoStep } from "@/app/admin/admin-accounts";
import { AddAdminForm } from "@/components/admin/add-admin-form";
import { btnGhost, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";

type AdminRow = { id: string; email: string; full_name: string | null; created_at: string; last_sign_in_at: string | null; two_step: boolean };
const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" }) : "Never";

export default async function AdminsPage() {
  const { supabase, user } = await requireAdmin("/admin/admins");
  const { data, error } = await supabase.rpc("admin_list_admins");
  const admins = (data ?? []) as AdminRow[];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section>
        <h1 className="text-2xl font-bold text-slate-950">Admins</h1>
        <p className="mt-1 text-sm text-slate-600">People who can open this panel at <b>/admin</b>. Students never see it.</p>
        {error && <div className="mt-4"><Notice tone="error">{error.message}</Notice></div>}
        <ul className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {admins.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{a.full_name || a.email}{a.id === user.id && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">You</span>}</p>
                <p className="truncate text-sm text-slate-500">{a.email} · last sign-in: {fmt(a.last_sign_in_at)}</p>
                <p className={`mt-0.5 text-xs font-semibold ${a.two_step ? "text-emerald-700" : "text-amber-700"}`}>Two-step login: {a.two_step ? "on" : "off"}</p>
              </div>
              {a.id !== user.id && a.two_step && (
                <form action={resetTwoStep}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className={btnGhost}>Lost phone: reset two-step</button>
                </form>
              )}
              {a.id !== user.id && admins.length > 1 && (
                <form action={removeAdmin}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className={`${btnGhost} hover:border-rose-300 hover:text-rose-700`}>Remove admin</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-950">Add an admin</h2>
        <p className="mt-1 text-sm text-slate-600">New email: an admin login is created with this password. Existing student email: that account becomes an admin (password not needed).</p>
        <AddAdminForm />
      </section>
    </div>
  );
}
