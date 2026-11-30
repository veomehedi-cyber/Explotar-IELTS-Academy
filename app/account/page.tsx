import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "My account | Explotar IELTS Academy", robots: { index: false } };
export const dynamic = "force-dynamic";

type Attempt = { id: string; status: string; score: number | null; total: number | null; started_at: string; mock_tests: { title: string; slug: string } | null };

export default async function AccountPage({ searchParams }: { searchParams: { notice?: string } }) {
  const { supabase, user, profile } = await requireUser("/account");
  const { data } = await supabase
    .from("mock_attempts")
    .select("id, status, score, total, started_at, mock_tests(title, slug)")
    .order("started_at", { ascending: false })
    .limit(20);
  const attempts = (data ?? []) as unknown as Attempt[];

  return (
    <section className="container-page max-w-3xl py-12 sm:py-16">
      {searchParams.notice === "not-admin" && (
        <p role="alert" className="mb-6 rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-900">
          That area is for administrators only.
        </p>
      )}
      <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">My account</p>
      <h1 className="mt-2 font-bangla text-3xl font-bold text-slate-950">{profile?.full_name || "Student"}</h1>
      <p className="mt-1 text-slate-600">{user.email}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {profile?.role === "admin" && (
          <Link href="/admin" className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Admin panel</Link>
        )}
        <Link href="/mock-test" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">Take a mock test</Link>
        <form action="/auth/signout" method="post">
          <button className="rounded-full border px-5 py-2.5 text-sm font-semibold">Sign out</button>
        </form>
      </div>

      <h2 className="mt-12 text-xl font-bold">Mock test history</h2>
      {attempts.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed p-6 text-center text-slate-500">No attempts yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {attempts.map((a) => (
            <li key={a.id} className="flex items-center justify-between rounded-xl border p-4">
              <div>
                <p className="font-semibold">{a.mock_tests?.title ?? "Mock test"}</p>
                <p className="text-sm text-slate-500">{new Date(a.started_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              <span className="text-sm font-bold text-primary">
                {a.status === "submitted" ? `${a.score}/${a.total}` : <Link href={`/mock-test/${a.mock_tests?.slug ?? ""}`}>Continue →</Link>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
