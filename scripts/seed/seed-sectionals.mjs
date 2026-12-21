// Builds sectional tests (one skill each) from the sets of the two full Explotar mock tests.
// Safe to re-run: existing slugs are skipped.
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error: authError } = await db.auth.signInWithPassword({ email: process.env.SEED_EMAIL, password: process.env.SEED_PASSWORD });
if (authError) throw authError;

const LABEL = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
const LEVEL = { 1: { listening: "easy", reading: "medium", writing: "medium", speaking: "easy" }, 2: { listening: "medium", reading: "hard", writing: "medium", speaking: "medium" } };
for (const n of [1, 2]) {
  const { data: full } = await db.from("portal_mock_tests").select("id").eq("slug", `explotar-mock-test-${n}`).single();
  const { data: items } = await db.from("portal_mock_items").select("set_id, position, practice_sets(skill)").eq("mock_id", full.id).order("position");
  for (const skill of ["listening", "reading", "writing", "speaking"]) {
    const slug = `explotar-${skill}-test-${n}`;
    const { data: exists } = await db.from("portal_mock_tests").select("id").eq("slug", slug).maybeSingle();
    if (exists) { console.log(`skip ${slug}`); continue; }
    const { data: m, error } = await db.from("portal_mock_tests").insert({
      title: `Explotar ${LABEL[skill]} Test ${n}`, slug, mode: "sectional", skill, category: "Practice",
      level: LEVEL[n][skill], exam_type: "academic", status: "published", sort_order: n,
      description: `${LABEL[skill]} section from Explotar Mock Test ${n}.`,
    }).select("id").single();
    if (error) throw error;
    const mine = items.filter((i) => i.practice_sets?.skill === skill);
    const { error: ie } = await db.from("portal_mock_items").insert(mine.map((i, k) => ({ mock_id: m.id, set_id: i.set_id, position: k })));
    if (ie) throw ie;
    console.log(`added ${slug} with ${mine.length} parts`);
  }
}
await db.auth.signOut();
