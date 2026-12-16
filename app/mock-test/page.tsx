import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { load } from "@/lib/content/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;
export const metadata: Metadata = buildMetadata({
  title: "Free IELTS Mock Test Online (Reading, Listening, Writing) with Instant Score",
  description: "Take a free IELTS mock test online: timed Reading and Listening practice with instant band scores, plus Writing tasks. Practise like the real exam with Explotar IELTS Academy.",
  keywords: ["free IELTS mock test", "IELTS mock test online", "IELTS practice test", "IELTS reading test", "IELTS listening test", "IELTS mock test Bangladesh"],
  path: "/mock-test",
});

type Test = { slug: string; title: string; description: string | null; module: string; duration_minutes: number; is_free: boolean; visibility: string };

export default async function MockTestsPage() {
  const tests = await load<Test[]>("mock_tests", (db) => db.from("mock_tests").select("slug, title, description, module, duration_minutes, is_free, visibility").eq("status", "published").order("created_at"), []);
  return (
    <>
      <PageHero eyebrow="Practice" title="IELTS Mock Tests" crumb="Mock tests" description="Timed practice with instant scoring. Create a free account to save your results." />
      <section className="container-page py-12">
        {tests.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-slate-500">Mock tests are coming soon.</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tests.map((t) => (
              <li key={t.slug} className="rounded-2xl border bg-white p-6 shadow-soft">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">{t.module} · {t.duration_minutes} min
                  <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] ${t.visibility === "public" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{t.visibility === "public" ? "Free" : "🔒 Students only"}</span></p>
                <h2 className="mt-2 text-lg font-bold">{t.title}</h2>
                {t.description && <p className="mt-2 text-sm text-slate-600">{t.description}</p>}
                <Link href={`/mock-test/${t.slug}`} className={`mt-4 inline-flex min-h-12 items-center justify-center rounded-full px-6 text-sm font-semibold ${t.visibility === "public" ? "bg-primary text-white" : "bg-slate-900 text-white"}`}>{t.visibility === "public" ? "Start test" : "Students: start test"}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
