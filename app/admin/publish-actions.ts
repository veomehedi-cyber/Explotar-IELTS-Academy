"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { tryPublish } from "@/lib/portal/publish";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const editor = (kind: "set" | "mock", id: string) => `/admin/${kind === "set" ? "practice_sets" : "portal_mock_tests"}/${id}`;

function refresh() {
  revalidatePath("/", "layout");
}

/** Publish button (portal cards, editor panel, admin lists). Missing items → the editor, marked red. */
export async function publishPortalItem(f: FormData) {
  const { supabase } = await requireAdmin();
  const kind = text(f, "kind") === "mock" ? "mock" : "set";
  const id = text(f, "id");
  if (!UUID.test(id)) return;
  const ok = await tryPublish(supabase, kind, id);
  refresh();
  const back = text(f, "back");
  if (!ok) redirect(back.startsWith("/mock-test") ? `${back}${back.includes("?") ? "&" : "?"}blocked=${id}` : `${editor(kind, id)}?publish=blocked`);
  redirect(back.startsWith("/mock-test") || back.startsWith("/admin/") ? back : `${editor(kind, id)}?publish=done`);
}

export async function unpublishPortalItem(f: FormData) {
  const { supabase } = await requireAdmin();
  const kind = text(f, "kind") === "mock" ? "mock" : "set";
  const id = text(f, "id");
  if (!UUID.test(id)) return;
  await supabase.from(kind === "set" ? "practice_sets" : "portal_mock_tests").update({ status: "draft" }).eq("id", id);
  refresh();
  const back = text(f, "back");
  redirect(back.startsWith("/mock-test") ? back : `${editor(kind, id)}?publish=draft`);
}
