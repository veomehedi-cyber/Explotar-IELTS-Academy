// Loads the original Explotar mock tests into the Mock Test portal.
// Signs in as an admin (RLS allows admins to write) and inserts sets, questions and the mock tests.
// Safe to re-run: a mock test whose slug already exists is skipped.
//
//   SEED_EMAIL=admin@... SEED_PASSWORD=... NEXT_PUBLIC_SUPABASE_URL=... NEXT_PUBLIC_SUPABASE_ANON_KEY=... \
//     node scripts/seed/seed-mocks.mjs
import { createClient } from "@supabase/supabase-js";
import { MOCK_1 } from "./mock-test-1.mjs";
import { MOCK_2 } from "./mock-test-2.mjs";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const toOptions = (opts) => {
  const list = opts?.map((line, i) => {
    const m = line.match(/^([A-Z]|[ivxlc]{1,6})\.\s+(.+)$/i);
    return m ? { id: m[1].length === 1 ? m[1].toUpperCase() : m[1].toLowerCase(), label: m[2] } : { id: LETTERS[i], label: line };
  }) ?? null;
  // Roman numeral lists (headings) stay lower case.
  if (list && list.length > 1 && list.every((o) => /^[ivxlc]+$/i.test(o.id)) && list.some((o) => o.id.length > 1)) return list.map((o) => ({ ...o, id: o.id.toLowerCase() }));
  return list;
};
const toAnswers = (a) => (Array.isArray(a) ? a : String(a).split("|").map((x) => x.trim()).filter(Boolean));

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error: authError } = await db.auth.signInWithPassword({ email: process.env.SEED_EMAIL, password: process.env.SEED_PASSWORD });
if (authError) throw authError;

for (const [order, mock] of [MOCK_1, MOCK_2].entries()) {
  const { data: exists } = await db.from("portal_mock_tests").select("id").eq("slug", mock.slug).maybeSingle();
  if (exists) { console.log(`skip ${mock.slug} (exists)`); continue; }
  const { data: m, error: me } = await db.from("portal_mock_tests").insert({
    title: mock.title, slug: mock.slug, mode: "full", category: mock.category, level: mock.level,
    exam_type: "academic", status: "published", sort_order: order,
    description: "Original Explotar practice test in the IELTS Academic format.",
  }).select("id").single();
  if (me) throw me;
  for (const [pos, s] of mock.sets.entries()) {
    const { questions = [], ...set } = s;
    const { data: row, error: se } = await db.from("practice_sets").insert({
      ...set, source: "Practice set", exam_type: "academic", status: "published", sort_order: order * 100 + pos,
    }).select("id").single();
    if (se) throw se;
    if (questions.length) {
      const { error: qe } = await db.from("set_questions").insert(questions.map(([number, type, prompt, opts, ans, group]) => ({
        set_id: row.id, number, type, prompt, options: toOptions(opts), answers: type === "speaking_question" ? [] : toAnswers(ans),
        group_instructions: group ?? set.instructions ?? null,
      })));
      if (qe) throw qe;
    }
    const { error: ie } = await db.from("portal_mock_items").insert({ mock_id: m.id, set_id: row.id, position: pos });
    if (ie) throw ie;
  }
  console.log(`added ${mock.slug}: ${mock.sets.length} sets, ${mock.sets.reduce((n, s) => n + (s.questions?.length ?? 0), 0)} questions`);
}
await db.auth.signOut();
