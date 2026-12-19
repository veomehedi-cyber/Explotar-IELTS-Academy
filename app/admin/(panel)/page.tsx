import Link from "next/link";
import { BookOpen, ClipboardList, GraduationCap, Inbox, Plus, UserCheck, UserX, Users, UsersRound } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { StatusBadge } from "@/components/admin/ui";

export default async function AdminOverview() {
  const { supabase } = await requireAdmin();
  const count = async (t: string, filter?: [string, string]) => {
    let q = supabase.from(t).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const nowIso = new Date().toISOString();
  const [newAdmissions, newLeads, students, teachers, enrolled, classes, courses, posts, blocked, expiredByDate, recent] = await Promise.all([
    count("admissions", ["status", "pending"]), count("leads", ["status", "new"]), count("profiles", ["role", "student"]), count("profiles", ["role", "teacher"]),
    count("enrollments", ["status", "active"]), count("batches", ["status", "published"]), count("courses", ["status", "published"]), count("blog_posts", ["status", "published"]),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").neq("status", "active").then((r) => r.count ?? 0),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("status", "active").lt("access_expires_at", nowIso).then((r) => r.count ?? 0),
    supabase.from("leads").select("id, full_name, phone, source, status, created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const noAccess = blocked + expiredByDate;

  const portal = [
    { label: "Students", n: students, href: "/admin/students", Icon: Users, tone: "from-indigo-600 to-violet-600" },
    { label: "With portal access", n: Math.max(0, students - noAccess), href: "/admin/students", Icon: UserCheck, tone: "from-emerald-500 to-green-600" },
    { label: "Access ended / blocked", n: noAccess, href: "/admin/students", Icon: UserX, tone: "from-rose-500 to-red-600" },
    { label: "Teachers", n: teachers, href: "/admin/students", Icon: GraduationCap, tone: "from-sky-500 to-blue-600" },
    { label: "Active classes", n: classes, href: "/admin/batches", Icon: UsersRound, tone: "from-orange-400 to-orange-600" },
  ];
  const office: [string, number, string][] = [
    ["New admissions to check", newAdmissions, "/admin/admissions?status=pending"], ["New leads", newLeads, "/admin/leads?status=new"],
    ["Active enrollments", enrolled, "/admin/enrollments"], ["Published courses", courses, "/admin/courses"], ["Published blog posts", posts, "/admin/blog_posts"],
  ];
  const actions: [string, string][] = [
    ["Give a student access", "/admin/students"], ["New class", "/admin/batches/new"], ["New plan", "/admin/plans/new"],
    ["New course", "/admin/courses/new"], ["New blog post", "/admin/blog_posts/new"],
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">Overview</h1>

      <section className="mt-5 rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-white/60">Mock Test portal</p>
            <h2 className="text-xl font-bold">Students, access and classes</h2>
          </div>
          <Link href="/mock-test" className="inline-flex min-h-tap items-center rounded-full bg-white px-5 text-sm font-semibold text-indigo-950">Open the portal →</Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {portal.map(({ label, n, href, Icon, tone }) => (
            <Link key={label} href={href} className="rounded-2xl bg-white/10 p-4 transition hover:bg-white/15">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${tone}`}><Icon size={18} aria-hidden /></span>
              <p className="mt-3 text-3xl font-bold">{n}</p>
              <p className="text-sm text-white/70">{label}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Inbox size={19} aria-hidden /> Office</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {office.map(([label, n, href]) => (
              <Link key={label} href={href} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-primary">
                <p className="text-3xl font-bold text-primary">{n}</p>
                <p className="mt-1 text-sm text-slate-600">{label}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 flex items-center gap-2 font-bold"><ClipboardList size={18} aria-hidden /> Quick actions</h2>
          <ul className="space-y-1">
            {actions.map(([label, href]) => (
              <li key={label}><Link href={href} className="flex min-h-tap items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Plus size={16} className="text-primary" aria-hidden /> {label}</Link></li>
            ))}
            <li><Link href="/teacher" className="flex min-h-tap items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><BookOpen size={16} className="text-primary" aria-hidden /> Teacher panel</Link></li>
          </ul>
        </section>
      </div>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Latest leads</h2>
          <Link href="/admin/leads" className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">All leads →</Link>
        </div>
        {(recent.data ?? []).length === 0 ? (
          <p className="rounded-2xl border border-dashed p-8 text-center text-slate-500">No leads yet. Contact and counseling form submissions appear here.</p>
        ) : (
          <ul className="divide-y rounded-2xl border border-slate-200 bg-white">
            {(recent.data ?? []).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-semibold">{l.full_name} <span className="font-normal text-slate-500">· {l.phone} · {l.source}</span></span>
                <span className="flex items-center gap-3 text-slate-500">
                  {new Date(l.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}
                  <StatusBadge status={l.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
