import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const count = async (t: string, col?: string, val?: string) => {
    let q = supabase.from(t).select("id", { count: "exact", head: true });
    if (col && val) q = q.eq(col, val);
    return (await q).count ?? 0;
  };
  const [newLeads, leads, stories, reviews, posts, courses, attempts] = await Promise.all([
    count("leads", "status", "new"), count("leads"), count("success_stories", "status", "published"),
    count("reviews", "status", "published"), count("blog_posts", "status", "published"),
    count("courses", "status", "published"), count("mock_attempts"),
  ]);
  const cards: [string, number, string][] = [
    ["New leads", newLeads, "/admin/leads"], ["All leads", leads, "/admin/leads"], ["Published stories", stories, "/admin/stories"],
    ["Published reviews", reviews, "/admin/reviews"], ["Published posts", posts, "/admin/posts"], ["Published courses", courses, "/admin/content"],
    ["Mock attempts", attempts, "/admin"],
  ];
  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, n, href]) => (
          <Link key={label} href={href} className="rounded-2xl border bg-white p-5 shadow-soft">
            <p className="text-3xl font-bold text-primary">{n}</p>
            <p className="mt-1 text-sm text-slate-600">{label}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
