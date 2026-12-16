"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";

/** Gives a private mock test to students by email (one per line or comma separated). */
export async function grantMockAccess(form: FormData) {
  const { supabase } = await requireAdmin("/admin/mock_tests");
  const testId = String(form.get("test_id") ?? "");
  const emails = String(form.get("emails") ?? "").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
  const back = `/admin/mock_tests/${testId}`;
  if (!emails.length) redirect(`${back}?access=empty#access`);

  const { data: users } = await supabase.from("profiles").select("id, email").in("email", emails);
  const found = users ?? [];
  if (found.length) {
    await supabase.from("mock_test_access").upsert(found.map((u) => ({ user_id: u.id, test_id: testId })), { onConflict: "user_id,test_id", ignoreDuplicates: true });
  }
  const missing = emails.filter((e) => !found.some((u) => (u.email ?? "").toLowerCase() === e));
  revalidatePath(back);
  redirect(`${back}?access=${found.length}${missing.length ? `&missing=${encodeURIComponent(missing.join(","))}` : ""}#access`);
}

export async function revokeMockAccess(form: FormData) {
  const { supabase } = await requireAdmin("/admin/mock_tests");
  const testId = String(form.get("test_id") ?? "");
  const userId = String(form.get("user_id") ?? "");
  await supabase.from("mock_test_access").delete().eq("test_id", testId).eq("user_id", userId);
  revalidatePath(`/admin/mock_tests/${testId}`);
  redirect(`/admin/mock_tests/${testId}?access=removed#access`);
}
