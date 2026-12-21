import type { SupabaseClient } from "@supabase/supabase-js";
import { checkMockTest, checkPracticeSet } from "./publish-check";

/**
 * Publishes a practice set or portal mock test only when nothing is missing. A mock test takes
 * its ready draft sets live with it. Returns false (and leaves it as a draft) when something is missing.
 */
export async function tryPublish(db: SupabaseClient, kind: "set" | "mock", id: string): Promise<boolean> {
  if (kind === "set") {
    if ((await checkPracticeSet(db, id)).length) {
      await db.from("practice_sets").update({ status: "draft" }).eq("id", id);
      return false;
    }
    await db.from("practice_sets").update({ status: "published" }).eq("id", id);
    return true;
  }
  const { issues, draftSets } = await checkMockTest(db, id);
  if (issues.length) {
    await db.from("portal_mock_tests").update({ status: "draft" }).eq("id", id);
    return false;
  }
  if (draftSets.length) await db.from("practice_sets").update({ status: "published" }).in("id", draftSets);
  await db.from("portal_mock_tests").update({ status: "published" }).eq("id", id);
  return true;
}
