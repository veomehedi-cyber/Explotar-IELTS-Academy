import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { EntityForm } from "@/components/admin/entity-form";
import { QuestionManager, type AdminQuestion } from "@/components/admin/question-manager";
import { MockAccessPanel } from "@/components/admin/mock-access-panel";
import { SetQuestionEditor } from "@/components/admin/set-question-editor";
import { MockBuilder, type BuilderItem, type BuilderSet } from "@/components/admin/mock-builder";
import type { SetQuestion } from "@/lib/portal/questions";
import { btnGhost, Notice } from "@/components/admin/ui";
import { getEntity } from "@/lib/admin/entities";
import { encode } from "@/lib/admin/fields";
import { loadRelations } from "@/lib/admin/relations";
import { requireAdmin } from "@/lib/auth/session";
import { PublishPanel } from "@/components/admin/publish-panel";
import { checkMockTest, checkPracticeSet, type PublishIssue } from "@/lib/portal/publish-check";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditEntity(
  props: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ saved?: string; access?: string; missing?: string; publish?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const entity = getEntity(params.entity);
  if (!entity || !UUID.test(params.id)) notFound();
  const { supabase } = await requireAdmin(`/admin/${entity.key}/${params.id}`);

  const [{ data: row }, relations] = await Promise.all([
    supabase.from(entity.table).select("*").eq("id", params.id).maybeSingle(),
    loadRelations(supabase, entity.fields),
  ]);
  if (!row) notFound();
  const values = Object.fromEntries(entity.fields.map((f) => [f.name, encode(f, row[f.name])]));

  let questions: AdminQuestion[] = [];
  let granted: { user_id: string; full_name: string | null; email: string | null }[] = [];
  let approvedEmails: string[] = [];
  if (entity.key === "mock_tests") {
    const { data } = await supabase
      .from("mock_questions")
      .select("id, position, type, context, prompt, options, mock_answer_keys(accepted_answers, explanation)")
      .eq("test_id", params.id)
      .order("position");
    questions = ((data ?? []) as unknown as (Omit<AdminQuestion, "accepted_answers" | "explanation"> & {
      mock_answer_keys: { accepted_answers: string[]; explanation: string | null } | null;
    })[]).map(({ mock_answer_keys: k, ...q }) => ({ ...q, accepted_answers: k?.accepted_answers ?? [], explanation: k?.explanation ?? null }));
    const [{ data: acc }, { data: appr }] = await Promise.all([
      supabase.from("mock_test_access").select("user_id").eq("test_id", params.id),
      supabase.from("profiles").select("email").eq("is_approved", true).eq("role", "student").limit(200),
    ]);
    const ids = (acc ?? []).map((a) => a.user_id);
    if (ids.length) {
      const { data: people } = await supabase.from("profiles").select("id, full_name, email").in("id", ids);
      granted = (people ?? []).map((p) => ({ user_id: p.id, full_name: p.full_name, email: p.email }));
    }
    approvedEmails = (appr ?? []).map((p) => p.email).filter((e): e is string => !!e);
  }
  let setQuestions: SetQuestion[] = [];
  if (entity.key === "practice_sets") {
    const { data } = await supabase.from("set_questions").select("id, number, type, group_instructions, prompt, options, answers, explanation").eq("set_id", params.id).order("number");
    setQuestions = (data ?? []) as SetQuestion[];
  }
  let builderItems: BuilderItem[] = [];
  let builderSets: BuilderSet[] = [];
  if (entity.key === "portal_mock_tests") {
    const [{ data: its }, { data: sets }] = await Promise.all([
      supabase.from("portal_mock_items").select("id, position, set_id").eq("mock_id", params.id).order("position"),
      supabase.from("practice_sets").select("id, title, skill, part, status, set_questions(count)").neq("status", "archived").order("skill").order("part").order("title"),
    ]);
    builderSets = ((sets ?? []) as unknown as (Omit<BuilderSet, "questions"> & { set_questions: { count: number }[] })[])
      .map(({ set_questions, ...x }) => ({ ...x, questions: set_questions?.[0]?.count ?? 0 }));
    builderItems = (its ?? []).flatMap((i) => {
      const set = builderSets.find((x) => x.id === i.set_id);
      return set ? [{ id: i.id, position: i.position, set }] : [];
    });
  }

  const accessMsg = searchParams.access === "removed" ? "Access removed."
    : searchParams.access === "empty" ? "Enter at least one email."
    : searchParams.access ? `Access given to ${searchParams.access} student(s).${searchParams.missing ? ` No account found for: ${searchParams.missing}` : ""}` : null;

  const portalKind = entity.key === "practice_sets" ? "set" : entity.key === "portal_mock_tests" ? "mock" : null;
  const issues: PublishIssue[] = portalKind === "set" ? await checkPracticeSet(supabase, params.id)
    : portalKind === "mock" ? (await checkMockTest(supabase, params.id)).issues : [];
  const missing = Object.fromEntries(issues.filter((i) => i.field).map((i) => [i.field!, `Needed before publishing: ${i.text}`]));

  const href = entity.publicHref?.(row);
  const title = row.title ?? row.name ?? row.student_name ?? row.author_name ?? `Edit ${entity.singular}`;

  return (
    <>
      {entity.portal && <MockAdminTabs />}
      <Link href={`/admin/${entity.key}`} className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">← {entity.label}</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {entity.key === "practice_sets" && (
          <Link href={`/mock-test/practice/${row.skill}?part=${row.part}`} className={btnGhost}><ExternalLink size={13} aria-hidden /> View in portal</Link>
        )}
        {entity.key === "portal_mock_tests" && (
          <Link href={`/mock-test/mock-tests?mode=${row.mode}${row.mode === "sectional" && row.skill ? `&skill=${row.skill}` : ""}`} className={btnGhost}><ExternalLink size={13} aria-hidden /> View in portal</Link>
        )}
        {href && row.status === "published" && (
          <a href={href} target="_blank" rel="noreferrer" className={btnGhost}><ExternalLink size={13} aria-hidden /> View on website</a>
        )}
      </div>
      {portalKind && <PublishPanel kind={portalKind} id={params.id} status={row.status} issues={issues} flash={searchParams.publish} />}
      {searchParams.saved && <div className="mb-6"><Notice>Saved. {entity.key === "mock_tests" || entity.key === "practice_sets" ? "Now add the questions below." : entity.key === "portal_mock_tests" ? "Now choose the sets below." : ""}</Notice></div>}
      <EntityForm entity={entity.key} id={params.id} fields={entity.fields} values={values} relations={relations} cancelHref={`/admin/${entity.key}`}
        publish={portalKind ? { status: row.status, missing: row.status === "published" ? {} : missing } : undefined} />
      {entity.key === "mock_tests" && (
        <MockAccessPanel testId={params.id} visibility={row.visibility} allApproved={Boolean(row.all_approved)} granted={granted} approvedEmails={approvedEmails} message={accessMsg} />
      )}
      {entity.key === "mock_tests" && <QuestionManager testId={params.id} questions={questions} />}
      {entity.key === "practice_sets" && <SetQuestionEditor setId={params.id} questions={setQuestions} />}
      {entity.key === "portal_mock_tests" && <MockBuilder mockId={params.id} mode={row.mode} skill={row.skill} items={builderItems} sets={builderSets} />}
    </>
  );
}
