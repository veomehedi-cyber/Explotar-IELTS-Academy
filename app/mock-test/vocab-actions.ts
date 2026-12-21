"use server";

import { requirePortal } from "@/lib/auth/session";
import { nextReview } from "@/lib/portal/vocab";

/** Records "I knew it" / "Still learning" for one word and schedules the next review. */
export async function reviewWord(wordId: string, knew: boolean) {
  if (!/^[0-9a-f-]{36}$/i.test(wordId)) return { ok: false };
  const { supabase, user } = await requirePortal("/mock-test/vocabulary");
  const { data: cur } = await supabase.from("user_vocab").select("box, reviews").eq("profile_id", user.id).eq("word_id", wordId).maybeSingle();
  const next = nextReview(cur?.box ?? 1, knew);
  const { error } = await supabase.from("user_vocab").upsert({
    profile_id: user.id, word_id: wordId, ...next, reviews: (cur?.reviews ?? 0) + 1, updated_at: new Date().toISOString(),
  });
  return { ok: !error, ...next };
}

/** Adds a word to "My words" without rating it. */
export async function saveWord(wordId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(wordId)) return { ok: false };
  const { supabase, user } = await requirePortal("/mock-test/vocabulary");
  const { error } = await supabase.from("user_vocab").upsert({ profile_id: user.id, word_id: wordId }, { onConflict: "profile_id,word_id", ignoreDuplicates: true });
  return { ok: !error };
}
