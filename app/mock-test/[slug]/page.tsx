import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MockRunner, type Question } from "@/components/mock/mock-runner";
import { requireUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mock test | Explotar IELTS Academy", robots: { index: false } };

export default async function MockTestPage({ params }: { params: { slug: string } }) {
  const { supabase, user } = await requireUser(`/mock-test/${params.slug}`);
  const { data: test } = await supabase.from("mock_tests").select("id, title, description, duration_minutes").eq("slug", params.slug).eq("status", "published").maybeSingle();
  if (!test) notFound();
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
