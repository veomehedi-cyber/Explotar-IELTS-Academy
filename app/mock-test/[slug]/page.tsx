import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MockRunner, type Question } from "@/components/mock/mock-runner";
import { requireUser } from "@/lib/auth/session";
import Link from "next/link";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mock test | Explotar IELTS Academy", robots: { index: false } };

export default async function MockTestPage({ params }: { params: { slug: string } }) {
  const { supabase, user } = await requireUser(`/mock-test/${params.slug}`);
  const { data: test } = await supabase.from("mock_tests").select("id, title, description, duration_minutes").eq("slug", params.slug).eq("status", "published").maybeSingle();
  if (!test) notFound();
  const { data: allowed } = await supabase.rpc("can_take_mock", { p_test_id: test.id });
  if (!allowed) {
    return (
      <section className="container-page max-w-xl py-14 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-2xl">🔒</span>
        <h1 className="mt-4 font-bangla text-2xl font-bold">{test.title}</h1>
        <p className="mt-3 font-bangla text-slate-600">এই মক টেস্টটি শুধু Explotar-এর শিক্ষার্থীদের জন্য। অ্যাক্সেস পেতে আমাদের সাথে যোগাযোগ করুন।</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Please give me access to the mock test: ${test.title}`)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-emerald-600 px-6 font-bold text-white">অ্যাক্সেস চাই (WhatsApp)</a>
          <Link href="/mock-test" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 px-6 font-semibold">ফ্রি টেস্ট দেখুন</Link>
        </div>
      </section>
    );
  }
  const [{ data: questions }, { data: attempt }] = await Promise.all([
    supabase.from("mock_questions").select("id, position, type, context, prompt, options").eq("test_id", test.id).order("position"),
    supabase.from("mock_attempts").select("id, answers, status, score, total").eq("test_id", test.id).eq("user_id", user.id).order("started_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  return (
    <section className="container-page max-w-3xl py-6 sm:py-10">
      <h1 className="font-bangla text-3xl font-bold">{test.title}</h1>
      {test.description && <p className="mt-2 text-slate-600">{test.description}</p>}
      <MockRunner
        testId={test.id}
        userId={user.id}
        minutes={test.duration_minutes}
        questions={(questions ?? []) as Question[]}
        attempt={attempt ? { id: attempt.id, answers: (attempt.answers ?? {}) as Record<string, string>, status: attempt.status, score: attempt.score, total: attempt.total } : null}
      />
    </section>
  );
}
