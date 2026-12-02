import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { StatusBadge } from "@/components/admin/ui";

export default async function AdminOverview() {
  const { supabase } = await requireAdmin();
  const count = async (t: string, filter?: [string, string]) => {
    let q = supabase.from(t).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const [newAdmissions, newLeads, leads, students, enrolled, courses, posts, stories, tests, attempts, recent] = await Promise.all([
    count("admissions", ["status", "pending"]), count("leads", ["status", "new"]), count("leads"), count("profiles", ["role", "student"]), count("enrollments", ["status", "active"]),
    count("courses", ["status", "published"]), count("blog_posts", ["status", "published"]), count("success_stories", ["status", "published"]),
    count("mock_tests", ["status", "published"]), count("mock_attempts", ["status", "submitted"]),
    supabase.from("leads").select("id, full_name, phone, source, status, created_at").order("created_at", { ascending: false }).limit(6),
  ]);

  const cards: [string, number, string][] = [
    ["New admissions to check", newAdmissions, "/admin/admissions?status=pending"], ["New leads", newLeads, "/admin/leads?status=new"], ["All leads", leads, "/admin/leads"],
    ["Registered students", students, "/admin/enrollments"], ["Active enrollments", enrolled, "/admin/enrollments"],
    ["Published courses", courses, "/admin/courses"], ["Published blog posts", posts, "/admin/blog_posts"],
    ["Published success stories", stories, "/admin/success_stories"], ["Published mock tests", tests, "/admin/mock_tests"],
    ["Mock tests taken", attempts, "/admin/mock_tests"],
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map(([label, n, href]) => (
          <Link key={label} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-primary">
            <p className="text-3xl font-bold text-primary">{n}</p>
            <p className="mt-1 text-sm text-slate-600">{label}</p>
          </Link>
        ))}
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
