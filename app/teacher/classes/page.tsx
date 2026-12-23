import { MapPin, Video } from "lucide-react";
import { requireTeacher } from "@/lib/auth/session";
import { loadTeacherData } from "@/lib/portal/teacher";

export const metadata = { title: "Classes" };

export default async function TeacherClasses(props: { searchParams: Promise<{ mode?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, user, profile } = await requireTeacher("/teacher/classes");
  const { classes, seatsUsed } = await loadTeacherData(supabase, user.id, profile?.role === "admin");
  const mode = searchParams.mode === "online" || searchParams.mode === "physical" ? searchParams.mode : "";
  const list = mode ? classes.filter((c) => c.mode === mode) : classes;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Classes</h1>
      <div className="flex gap-2">
        {[["", "All"], ["physical", "Physical"], ["online", "Online"]].map(([v, l]) => (
          <a key={l} href={v ? `?mode=${v}` : "?"} className={`inline-flex min-h-tap items-center rounded-full px-4 text-sm font-semibold ${mode === v ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-200"}`}>{l}</a>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">No classes here yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const used = seatsUsed.get(c.id) ?? 0;
            const total = c.seats_total ?? 0;
            return (
              <article key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{c.name}</h2>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">IELTS</span>
                  {c.status === "published" && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">ACTIVE</span>}
                </div>
                <p className="mt-1 text-sm text-slate-600">{c.courses?.title}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                  {c.mode === "online" ? <Video size={15} aria-hidden /> : <MapPin size={15} aria-hidden />}
                  {c.mode === "online" ? "Online" : c.branches?.name ?? "Physical"}{c.class_time ? ` · ${c.class_time}` : ""}
                </p>
                {c.teacher?.full_name && <p className="text-sm text-slate-600">Teacher: {c.teacher.full_name}</p>}
                {total > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-sm"><span>Seats {used} / {total}</span><span className="text-slate-500">Free {Math.max(0, total - used)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-600" style={{ width: `${Math.min(100, (used / total) * 100)}%` }} /></div>
                  </div>
                )}
                {c.mode === "online" && c.meeting_link && <a href={c.meeting_link} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary">Open meeting link →</a>}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
