// Loads the daily vocabulary bank (skips words that already exist). Same env vars as seed-mocks.mjs.
import { createClient } from "@supabase/supabase-js";
import { WORDS_1 } from "./vocab-words-1.mjs";
import { WORDS_2 } from "./vocab-words-2.mjs";
import { WORDS_3 } from "./vocab-words-3.mjs";

const rows = [WORDS_1, WORDS_2, WORDS_3].join("\n").split("\n").map((l) => l.trim()).filter(Boolean).map((line, i) => {
  const [word, pos, ipa, meaning, bangla, example, topic, level] = line.split("|").map((x) => x.trim());
  if (!level) throw new Error(`Bad line ${i + 1}: ${line}`);
  return { word, part_of_speech: pos, ipa, meaning, bangla, example, topic, level, status: "published", sort_order: 100 + i };
});
const seen = new Set();
for (const r of rows) { const k = r.word.toLowerCase(); if (seen.has(k)) throw new Error(`Duplicate: ${r.word}`); seen.add(k); }

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error: authError } = await db.auth.signInWithPassword({ email: process.env.SEED_EMAIL, password: process.env.SEED_PASSWORD });
if (authError) throw authError;
const { data: existing } = await db.from("vocab_words").select("word");
const have = new Set((existing ?? []).map((w) => w.word.toLowerCase()));
const fresh = rows.filter((r) => !have.has(r.word.toLowerCase()));
for (let i = 0; i < fresh.length; i += 100) {
  const { error } = await db.from("vocab_words").insert(fresh.slice(i, i + 100));
  if (error) throw error;
}
console.log(`words in file: ${rows.length}, added: ${fresh.length}, skipped (already there): ${rows.length - fresh.length}`);
await db.auth.signOut();
