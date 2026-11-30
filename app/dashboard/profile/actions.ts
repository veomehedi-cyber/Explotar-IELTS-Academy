"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";

export type ProfileState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const optional = (s: z.ZodTypeAny) => z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), s.nullable());

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100, "Name is too long."),
  phone: optional(z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number, e.g. 01712-345678.")),
  target_band: optional(
    z.coerce.number().min(4, "Choose a band from 4.0 to 9.0.").max(9, "Choose a band from 4.0 to 9.0.")
      .refine((n) => Number.isInteger(n * 2), "Use whole or half bands, e.g. 7 or 7.5.")
  ),
  exam_date: optional(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date.")),
});

export async function updateProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const { supabase, user } = await requireUser("/dashboard/profile");

  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  // RLS + column grants: a student can only update these columns of their own row.
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "Could not save your profile. Please try again." };

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
