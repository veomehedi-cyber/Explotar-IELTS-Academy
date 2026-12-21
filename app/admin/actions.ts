"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getEntity } from "@/lib/admin/entities";
import { decode, FieldError, slugify } from "@/lib/admin/fields";
import { sanitizeRichText } from "@/lib/sanitize";
import { tryPublish } from "@/lib/portal/publish";

// Every action re-checks that the caller is an admin and runs with the caller's own
// session, so Row Level Security in the database is a second lock.

export type FormState = { error?: string; fieldErrors?: Record<string, string>; ok?: string };

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Clear the cache of every public page, so changes appear on the website right away. */
function refreshSite() {
  revalidatePath("/", "layout");
}

/** Turns database errors into something an admin can act on. */
function friendly(message: string, code?: string): string {
  if (code === "23505") return "Something with the same URL name (slug) already exists. Change the URL name.";
  if (code === "23503") return "This item is still used elsewhere (for example a batch with students in it). Remove those first, or set it to Archived instead.";
  if (code === "23514") {
    if (message.includes("courses_offline_has_city")) return "Offline courses need a branch city.";
    if (message.includes("batches_dates_ordered")) return "The end date must be after the start date.";
    if (message.includes("class_sessions_time_ordered")) return "The end time must be after the start time.";
    return "One of the values is not allowed. Please check the form.";
  }
  if (code === "42501") return "You don't have permission to do that.";
  return message;
}

// ---------------------------------------------------------------------
// Generic create / update
// ---------------------------------------------------------------------
export async function saveEntity(_prev: FormState, f: FormData): Promise<FormState> {
  const { supabase, profile } = await requireAdmin();
  const entity = getEntity(text(f, "_entity"));
  if (!entity) return { error: "Unknown section." };
  const id = text(f, "_id") || null;

  // Only the configured fields are ever written.
  const data: Record<string, unknown> = {};
  const fieldErrors: Record<string, string> = {};
  for (const field of entity.fields) {
    try {
      data[field.name] = decode(field, f.get(field.name));
    } catch (e) {
      if (e instanceof FieldError) fieldErrors[e.field] = e.message;
      else throw e;
    }
  }
  // Empty slug: make one from the source field.
  for (const field of entity.fields) {
    if (field.kind === "slug" && !data[field.name] && field.from) {
      const v = slugify(String(data[field.from] ?? ""));
      if (v) data[field.name] = v;
      else fieldErrors[field.name] ??= "Add a URL name using English letters or numbers.";
    }
  }
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  // Per-table extras.
  if (entity.key === "courses" && data.mode === "offline") {
    if (!data.city) return { error: "Please fix the highlighted fields.", fieldErrors: { city: "Offline courses need a branch city." } };
    data.city = slugify(String(data.city));
  }
  if (entity.key === "courses" && data.mode === "online") data.city = null;
  if (entity.key === "blog_posts") {
    const html = sanitizeRichText(String(data.content ?? ""));
    data.content = html;
    const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
    data.reading_minutes = Math.max(1, Math.round(words / 200));
    if (!data.author_name) data.author_name = profile?.full_name || "Explotar IELTS Academy";
  }
  if (entity.key === "reviews") data.rating = Number(data.rating);
  if (entity.key === "assessment_courses" && !/^(\/[^\s]*|https:\/\/\S+)$/.test(String(data.href ?? "")))
    return { error: "Please fix the highlighted fields.", fieldErrors: { href: "Start with / (a page on this site) or https://" } };
  if (entity.key === "courses" && data.discount_fee_bdt != null && data.price_bdt != null && Number(data.discount_fee_bdt) >= Number(data.price_bdt))
    return { error: "Please fix the highlighted fields.", fieldErrors: { discount_fee_bdt: "The discounted fee must be lower than the actual fee." } };

  if (entity.key === "practice_sets") {
    for (const k of ["transcript", "passage", "prompt", "model_answer"]) if (data[k]) data[k] = sanitizeRichText(String(data[k]));
    const part = Number(data.part);
    data.part = part;
    if (data.skill === "reading" && part > 3) return { error: "Please fix the highlighted fields.", fieldErrors: { part: "Reading has passages 1–3." } };
    if (data.skill === "writing" && part > 2) return { error: "Please fix the highlighted fields.", fieldErrors: { part: "Writing has tasks 1–2." } };
    if (data.skill === "speaking" && part > 3) return { error: "Please fix the highlighted fields.", fieldErrors: { part: "Speaking has parts 1–3." } };
  }
  if (entity.key === "portal_mock_tests") {
    if (data.mode === "sectional" && !data.skill) return { error: "Please fix the highlighted fields.", fieldErrors: { skill: "Choose the skill for a sectional test." } };
    if (data.mode === "full") data.skill = null;
    if (data.opens_at && data.closes_at && String(data.closes_at) <= String(data.opens_at))
      return { error: "Please fix the highlighted fields.", fieldErrors: { closes_at: "Closing time must be after the opening time." } };
  }

  // First publish: stamp published_at.
  if ((entity.key === "blog_posts" || entity.key === "resources") && data.status === "published") {
    const current = id ? (await supabase.from(entity.table).select("published_at").eq("id", id).maybeSingle()).data : null;
    if (!current?.published_at) data.published_at = new Date().toISOString();
  }

  // Practice sets and portal mock tests: two buttons, "Save as draft" and "Publish".
  // Publishing only happens when nothing is missing (checked after saving).
  const portalItem = entity.key === "practice_sets" || entity.key === "portal_mock_tests";
  const intent = text(f, "_publish");
  if (portalItem && (intent === "draft" || !id)) data.status = "draft";

  const result = id
    ? await supabase.from(entity.table).update(data).eq("id", id).select("id").single()
    : await supabase.from(entity.table).insert(data).select("id").single();
  if (result.error) return { error: friendly(result.error.message, result.error.code) };

  refreshSite();
  // New mock test: go straight to its page so questions can be added.
  if (entity.key === "mock_tests" && !id) redirect(`/admin/mock_tests/${result.data.id}?saved=1`);
  // Practice sets and portal mock tests have more to fill in below the form: stay on the page.
  if (portalItem) {
    const newId = result.data.id as string;
    if (intent === "published") {
      const ok = await tryPublish(supabase, entity.key === "practice_sets" ? "set" : "mock", newId);
      refreshSite();
      redirect(`/admin/${entity.key}/${newId}?publish=${ok ? "done" : "blocked"}`);
    }
    redirect(`/admin/${entity.key}/${newId}?saved=1`);
  }
  redirect(`/admin/${entity.key}?saved=1`);
}

// ---------------------------------------------------------------------
// Delete and publish toggle (used on every list)
// ---------------------------------------------------------------------
export async function deleteEntity(_prev: FormState, f: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const entity = getEntity(text(f, "_entity"));
  if (!entity) return { error: "Unknown section." };
  const { error } = await supabase.from(entity.table).delete().eq("id", text(f, "id"));
  if (error) return { error: friendly(error.message, error.code) };
  refreshSite();
  revalidatePath(`/admin/${entity.key}`);
  return { ok: "Deleted." };
}

export async function setEntityStatus(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const entity = getEntity(text(f, "_entity"));
  const status = text(f, "status");
  if (!entity?.hasStatus || !["draft", "published", "archived"].includes(status)) return;
  if (status === "published" && (entity.key === "practice_sets" || entity.key === "portal_mock_tests")) {
    const id = text(f, "id");
    const ok = await tryPublish(supabase, entity.key === "practice_sets" ? "set" : "mock", id);
    refreshSite();
    revalidatePath(`/admin/${entity.key}`);
    if (!ok) redirect(`/admin/${entity.key}/${id}?publish=blocked`);
    return;
  }
  const patch: Record<string, unknown> = { status };
  if (status === "published" && (entity.key === "blog_posts" || entity.key === "resources")) {
    const { data } = await supabase.from(entity.table).select("published_at").eq("id", text(f, "id")).maybeSingle();
    if (!data?.published_at) patch.published_at = new Date().toISOString();
  }
  await supabase.from(entity.table).update(patch).eq("id", text(f, "id"));
  refreshSite();
  revalidatePath(`/admin/${entity.key}`);
}

// ---------------------------------------------------------------------
// Mock test questions + answer keys
// ---------------------------------------------------------------------
const QUESTION_TYPES = ["multiple_choice", "true_false_not_given", "short_answer"] as const;
const LETTERS = "abcdefghij";

export async function saveQuestion(_prev: FormState, f: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const testId = text(f, "test_id");
  const questionId = text(f, "question_id") || null;
  const type = text(f, "type") as (typeof QUESTION_TYPES)[number];
  const position = Number(text(f, "position"));
  const prompt = text(f, "prompt");
  const fieldErrors: Record<string, string> = {};

  if (!QUESTION_TYPES.includes(type)) fieldErrors.type = "Choose a question type.";
  if (!Number.isInteger(position) || position < 1) fieldErrors.position = "Use a whole number from 1.";
  if (!prompt) fieldErrors.prompt = "Write the question.";

  let options: { id: string; label: string }[] | null = null;
  let answers: string[] = [];
  if (type === "multiple_choice") {
    const labels = text(f, "options").split(/\r?\n/).map((l) => l.replace(/^[a-j][).:-]\s*/i, "").trim()).filter(Boolean);
    if (labels.length < 2) fieldErrors.options = "Add at least two options, one per line.";
    if (labels.length > LETTERS.length) fieldErrors.options = `Use at most ${LETTERS.length} options.`;
    options = labels.map((label, i) => ({ id: LETTERS[i], label }));
    const correct = text(f, "correct_option").toLowerCase();
    if (!options.some((o) => o.id === correct)) fieldErrors.correct_option = "Choose the correct option.";
    answers = [correct];
  } else if (type === "true_false_not_given") {
    const v = text(f, "correct_tfng");
    if (!["true", "false", "not given"].includes(v)) fieldErrors.correct_tfng = "Choose the correct answer.";
    answers = [v];
  } else {
    answers = text(f, "accepted_answers").split(/\r?\n/).map((a) => a.trim()).filter(Boolean);
    if (!answers.length) fieldErrors.accepted_answers = "Add at least one accepted answer.";
  }
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  const row = { test_id: testId, position, type, prompt, context: text(f, "context") || null, options };
  const q = questionId
    ? await supabase.from("mock_questions").update(row).eq("id", questionId).select("id").single()
    : await supabase.from("mock_questions").insert(row).select("id").single();
  if (q.error) {
    if (q.error.code === "23505") return { error: `Question number ${position} already exists in this test. Use another number.`, fieldErrors: { position: "Already used." } };
    return { error: friendly(q.error.message, q.error.code) };
  }

  const key = await supabase
    .from("mock_answer_keys")
    .upsert({ question_id: q.data.id, accepted_answers: answers, explanation: text(f, "explanation") || null });
  if (key.error) return { error: friendly(key.error.message, key.error.code) };

  refreshSite();
  revalidatePath(`/admin/mock_tests/${testId}`);
  return { ok: questionId ? "Question saved." : "Question added." };
}

export async function deleteQuestion(_prev: FormState, f: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("mock_questions").delete().eq("id", text(f, "id"));
  if (error) return { error: friendly(error.message, error.code) };
  refreshSite();
  revalidatePath(`/admin/mock_tests/${text(f, "test_id")}`);
  return { ok: "Deleted." };
}

// ---------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------
const LEAD_STATUSES = ["new", "contacted", "qualified", "enrolled", "closed"];

export async function updateLead(f: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const patch: Record<string, unknown> = {};
  const status = text(f, "status");
  if (status && LEAD_STATUSES.includes(status)) patch.status = status;
  if (f.has("admin_notes")) patch.admin_notes = text(f, "admin_notes") || null;
  if (!Object.keys(patch).length) return;
  await supabase.from("leads").update(patch).eq("id", text(f, "id"));
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function deleteLead(_prev: FormState, f: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("leads").delete().eq("id", text(f, "id"));
  if (error) return { error: friendly(error.message, error.code) };
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  return { ok: "Deleted." };
}
