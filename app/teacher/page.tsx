import Link from "next/link";
import { MessageSquareText, UserCheck, Users, UsersRound } from "lucide-react";
import { requireTeacher } from "@/lib/auth/session";
import { loadTeacherData } from "@/lib/portal/teacher";

export const metadata = { title: "Dashboard" };

export default async function TeacherDashboard() {
  const { supabase, user, profile } = await requireTeacher("/teacher");
  const { classes, students } = await loadTeacherData(supabase, user.id, profile?.role === "admin");
  const academic = students.filter((s) => s.exam_type !== "general").length;
  const tiles = [
    { label: "My students", value: students.length, Icon: Users, tone: "bg-indigo-50 text-indigo-700" },
    { label: "IELTS Academic", value: academic, Icon: UserCheck, tone: "bg-sky-50 text-sky-700" },
    { label: "IELTS General", value: students.length - academic, Icon: UserCheck, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Active classes", value: classes.filter((c) => c.status === "published").length, Icon: UsersRound, tone: "bg-violet-50 text-violet-700" },
    { label: "Pending reviews", value: 0, Icon: MessageSquareText, tone: "bg-rose-50 text-rose-700" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Hello, {profile?.full_name?.split(" ")[0] || "Teacher"}</h1>
        <p className="mt-1 text-slate-600">{profile?.role === "admin" ? "As an admin you see every class." : "Your classes and students at a glance."}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {tiles.map(({ label, value, Icon, tone }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon size={18} aria-hidden /></span>
            <p className="mt-3 text-3xl font-bold">{value}</p>
            <p className="text-sm text-slate-600">{label}</p>
          </div>
        ))}
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">My classes</h2>
          <Link href="/teacher/classes" className="text-sm font-semibold text-primary">All classes →</Link>
        </div>
        {classes.length === 0 ? (
          <p className="mt-3 text-slate-600">No classes yet. An admin assigns classes to you under Admin → Batches → Teacher.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {classes.slice(0, 5).map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="font-semibold">{c.name}</span>
                <span className="text-sm text-slate-500">{[c.courses?.title, c.mode === "online" ? "Online" : "Physical", c.class_time].filter(Boolean).join(" · ")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
