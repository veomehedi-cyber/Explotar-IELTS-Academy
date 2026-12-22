"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { EDITABLE_ROWS, PORTAL_TEXTS_KEY, REQUIRED, type PortalTexts, type TextChange } from "@/lib/portal/texts";

/** Saves the texts changed in one pen dialog. */
export async function saveTexts(changes: TextChange[]): Promise<{ error?: string }> {
  const { supabase } = await requireAdmin("/mock-test");
  if (!Array.isArray(changes) || !changes.length || changes.length > 40) return { error: "Nothing to save." };

  // Check everything first, so a dialog is never half-saved because of a typing mistake.
  for (const c of changes) {
    if (c.kind === "ui") {
      if (typeof c.key !== "string" || !c.key || c.key.length > 500 || (c.value !== null && String(c.value).length > 1000)) return { error: "This text is too long." };
      continue;
    }
    const option = c.table === "set_questions" && /^option:\d{1,2}$/.test(c.field);
    const max = option ? 400 : EDITABLE_ROWS[c.table]?.[c.field];
    if (!max || !/^[0-9a-f-]{36}$/i.test(c.id)) return { error: "This text cannot be changed here." };
    if (String(c.value).length > max) return { error: `Keep it under ${max} characters.` };
    if (!c.value.trim() && (option || REQUIRED.includes(c.field))) return { error: "This text cannot be empty." };
  }

  const ui = changes.filter((c): c is Extract<TextChange, { kind: "ui" }> => c.kind === "ui");
  if (ui.length) {
    const { data, error: re } = await supabase.from("site_settings").select("value").eq("key", PORTAL_TEXTS_KEY).maybeSingle();
    if (re) return { error: "Could not save. Please try again." };
    const texts: PortalTexts = { ...((data?.value as PortalTexts) ?? {}) };
    for (const c of ui) { if (c.value === null || c.value === c.key) delete texts[c.key]; else texts[c.key] = c.value; }
    const { error } = await supabase.from("site_settings").upsert({ key: PORTAL_TEXTS_KEY, value: texts }, { onConflict: "key" });
    if (error) return { error: "Could not save. Please try again." };
  }

  // Several fields of one row (and its options) go in one update.
  const rows = new Map<string, Extract<TextChange, { kind: "row" }>[]>();
  for (const c of changes) if (c.kind === "row") rows.set(`${c.table}|${c.id}`, [...(rows.get(`${c.table}|${c.id}`) ?? []), c]);
  for (const list of Array.from(rows.values())) {
    const { table, id } = list[0];
    const patch: Record<string, unknown> = {};
    for (const c of list) if (!c.field.startsWith("option:")) patch[c.field] = c.value.trim() || null;
    if (table === "set_questions" && (patch.group_instructions !== undefined || list.some((c) => c.field.startsWith("option:")))) {
      const { data: q } = await supabase.from("set_questions").select("set_id, options, group_instructions").eq("id", id).maybeSingle();
      if (!q) return { error: "This question no longer exists." };
      // Questions of one group share their instructions and (for matching) their option list.
      const { data: group } = await supabase.from("set_questions").select("id, options").eq("set_id", q.set_id).eq("group_instructions", q.group_instructions ?? "");
      if (list.some((c) => c.field.startsWith("option:"))) {
        const options = [...((q.options as { id: string; label: string }[]) ?? [])];
        for (const c of list) if (c.field.startsWith("option:")) { const i = Number(c.field.slice(7)); if (options[i]) options[i] = { ...options[i], label: c.value.trim() }; }
        const same = (group ?? []).filter((x) => JSON.stringify(x.options) === JSON.stringify(q.options)).map((x) => x.id);
        const { error } = await supabase.from("set_questions").update({ options }).in("id", Array.from(new Set([id, ...same])));
        if (error) return { error: "Could not save the options. Please try again." };
      }
      if (patch.group_instructions !== undefined) {
        const { error } = await supabase.from("set_questions").update({ group_instructions: patch.group_instructions }).in("id", Array.from(new Set([id, ...(group ?? []).map((x) => x.id)])));
        if (error) return { error: "Could not save the instructions. Please try again." };
        delete patch.group_instructions;
      }
    }
    if (Object.keys(patch).length) {
      const { error } = await supabase.from(table).update(patch).eq("id", id);
      if (error) return { error: error.code === "23505" ? "This text is already used elsewhere. Choose another." : "Could not save. Please try again." };
    }
  }
  revalidatePath("/mock-test", "layout");
  return {};
}
