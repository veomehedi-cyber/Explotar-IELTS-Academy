import { notFound, redirect } from "next/navigation";
import { ExamPlayer } from "@/components/mock-portal/exam-player";
import { requirePortal } from "@/lib/auth/session";
import type { Paper } from "@/lib/portal/paper";

export const metadata = { title: "Test" };

export default async function AttemptPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { supabase } = await requirePortal(`/mock-test/attempt/${params.id}`);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data, error } = await supabase.rpc("portal_attempt_paper", { p_attempt: params.id });
  if (error || !data) notFound();
  const paper = data as Paper;
  if (paper.attempt.status === "submitted") redirect(`/mock-test/results/${params.id}`);
  return <ExamPlayer paper={paper} />;
}
