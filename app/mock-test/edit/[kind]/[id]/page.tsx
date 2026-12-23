import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { TestEditor } from "@/components/admin/test-editor";
import { requirePortal } from "@/lib/auth/session";
import { SKILLS, type Skill } from "@/lib/portal/paper";
import type { EditSet } from "@/lib/portal/test-draft";

export const metadata = { title: "Edit test" };
const COLS = "id, skill, part, title, level, passage, transcript, prompt, image_url, audio_url, set_questions(id, number, type, prompt, options, answers, group_instructions, evidence)";
type Row = { id: string; skill: Skill; part: number; title: string; level: string; passage: string | null; transcript: string | null; prompt: string | null; image_url: string | null; audio_url: string | null;
  set_questions: { id: string; number: number; type: EditSet["questions"][number]["type"]; prompt: string; options: { id: string; label: string }[] | null; answers: string[]; group_instructions: string | null; evidence: EditSet["questions"][number]["evidence"] }[] };

/** Admins edit everything in a test: text, questions, answers and where each answer is. */
export default async function EditTestPage(props: { params: Promise<{ kind: string; id: string }> }) {
  const params = await props.params;
  const { supabase, profile } = await requirePortal(`/mock-test/edit/${params.kind}/${params.id}`);
  if (profile?.role !== "admin") redirect("/mock-test");
  if (!/^[0-9a-f-]{36}$/i.test(params.id) || !["mock", "set"].includes(params.kind)) notFound();
  let title = "", level = "medium", back = "/mock-test/practice", rows: Row[] = [];
  if (params.kind === "mock") {
    const [{ data: m }, { data: items }] = await Promise.all([
      supabase.from("portal_mock_tests").select("title, level, mode, skill").eq("id", params.id).maybeSingle(),
      supabase.from("portal_mock_items").select(`position, practice_sets(${COLS})`).eq("mock_id", params.id).order("position").returns<{ position: number; practice_sets: Row | null }[]>(),
    ]);
    if (!m) notFound();
    title = m.title; level = m.level;
    back = `/mock-test/mock-tests?mode=${m.mode}${m.mode === "sectional" ? `&skill=${m.skill}` : ""}`;
    rows = (items ?? []).flatMap((i) => (i.practice_sets ? [i.practice_sets] : [])).sort((a, b) => SKILLS.indexOf(a.skill) - SKILLS.indexOf(b.skill) || a.part - b.part);
  } else {
    const { data } = await supabase.from("practice_sets").select(COLS).eq("id", params.id).maybeSingle<Row>();
    if (!data) notFound();
    title = data.title; level = data.level; rows = [data];
    back = `/mock-test/practice/${data.skill}?part=${data.part}`;
  }
  const sets: EditSet[] = rows.map((r) => ({
    id: r.id, skill: r.skill, part: r.part, title: r.title, image: r.image_url, audio: r.audio_url,
    html: (r.skill === "reading" ? r.passage : r.skill === "listening" ? r.transcript : r.prompt) ?? "",
    questions: [...r.set_questions].sort((a, b) => a.number - b.number).map((q) => ({ id: q.id, number: q.number, type: q.type, prompt: q.prompt, options: q.options ?? [], answers: q.answers ?? [], group: q.group_instructions ?? "", evidence: q.evidence })),
  }));
  return (
    <div className="space-y-4">
      <Link href={back} className="text-sm font-semibold text-primary">← Back</Link>
      <h1 className="text-2xl font-bold">Edit: {title}</h1>
      {sets.length ? <TestEditor initial={{ mockId: params.kind === "mock" ? params.id : undefined, title, level, sets }} back={back} />
        : <p className="rounded-2xl bg-white p-8 text-center text-slate-600">This test has no parts yet. <Link href={`/admin/portal_mock_tests/${params.id}`} className="font-semibold text-primary">Choose its parts →</Link></p>}
    </div>
  );
}
