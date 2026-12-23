import { Search } from "lucide-react";
import { CopyButton } from "@/components/mock-portal/copy-button";
import { requireTeacher } from "@/lib/auth/session";
import { accessLabel, hasAccess } from "@/lib/portal/access";
import { loadTeacherData } from "@/lib/portal/teacher";

export const metadata = { title: "Students" };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

export default async function TeacherStudents(props: { searchParams: Promise<{ q?: string; tab?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, user, profile } = await requireTeacher("/teacher/students");
  const { students } = await loadTeacherData(supabase, user.id, profile?.role === "admin");
  const q = (searchParams.q ?? "").trim().toLowerCase();
  const tab = ["paid", "demo"].includes(searchParams.tab ?? "") ? searchParams.tab! : "";
  const list = students.filter((s) =>
    (!tab || s.plan_type === tab) &&
    (!q || [s.full_name, s.email, s.phone, s.student_code].some((v) => v?.toLowerCase().includes(q))));
  const count = (t: string) => students.filter((s) => s.plan_type === t).length;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Students</h1>
      <div className="flex flex-wrap gap-2">
        {[["", "All students", students.length], ["paid", "Paid", count("paid")], ["demo", "Demo", count("demo")]].map(([v, l, n]) => (
          <a key={String(l)} href={`?${new URLSearchParams({ ...(v ? { tab: String(v) } : {}), ...(q ? { q } : {}) })}`}
            className={`inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-sm font-semibold ${tab === v ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-200"}`}>
            {l} <span className="rounded-full bg-black/10 px-2 text-xs">{n}</span>
          </a>
        ))}
      </div>
      <form className="flex max-w-md gap-2">
        {tab && <input type="hidden" name="tab" value={tab} />}
        <input name="q" defaultValue={q} placeholder="Name, email or student ID" className="min-h-tap w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
        <button className="inline-flex min-h-tap items-center rounded-full border border-slate-300 bg-white px-4" aria-label="Search"><Search size={16} /></button>
      </form>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          {students.length ? "Nothing matches this search." : "No students yet. Students appear here when they are enrolled in your classes."}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{(s.full_name ?? "?").charAt(0).toUpperCase()}</span>
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold">
                  {s.full_name || "No name"}{" "}
                  {s.plan_type && <span className={`ml-1 rounded px-1.5 py-0.5 text-xs font-bold ${s.plan_type === "demo" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>{s.plan_type.toUpperCase()}</span>}
                </p>
                <p className="flex items-center text-sm text-slate-500">{s.student_code}{s.student_code && <CopyButton value={s.student_code} label="student ID" />}</p>
              </div>
              <div className="text-sm text-slate-600">
                <p>{s.exam_type === "general" ? "IELTS General" : "IELTS Academic"} · {s.classes.join(", ")}</p>
                <p className={hasAccess(s.status, s.access_expires_at) ? "text-slate-500" : "font-semibold text-rose-700"}>{accessLabel(s.status, s.access_expires_at)} · Joined {fmt(s.created_at)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
