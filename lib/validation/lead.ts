// Validation for the Contact and Free Counseling forms.
// Used twice: in the browser for instant feedback, and again in the Server Action,
// which is the one that counts (the browser can be bypassed).
// The limits mirror the CHECK constraints on public.leads.
import { z } from "zod";

export type LeadSource = "contact" | "counseling";

export const contactInterests = [
  "IELTS Offline Batch",
  "Online Private Batch",
  "Online PTE",
  "Online Spoken English",
  "Online Grammar",
  "Mock Test",
  "Something else",
] as const;

export const counselingInterests = [
  "IELTS Online Course",
  "IELTS Offline Course",
  "Spoken English Online Course",
  "Spoken English Offline Course",
  "Kids' English Course",
] as const;

const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const base = {
  name: z
    .string({ required_error: "Please enter your name." })
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name is too long."),
  phone: z
    .string({ required_error: "Enter a valid phone number." })
    .trim()
    .regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number."),
  email: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(254, "Email is too long.").email("Enter a valid email address.").optional()
  ),
};

export const contactSchema = z.object({
  ...base,
  interest: z.enum(contactInterests, { errorMap: () => ({ message: "Please choose an option." }) }),
  message: z
    .string({ required_error: "Please write a short message." })
    .trim()
    .min(5, "Please write a short message.")
    .max(2000, "Message is too long (2000 characters max)."),
});

export const counselingSchema = z.object({
  ...base,
  interest: z.enum(counselingInterests, { errorMap: () => ({ message: "Please select your interest." }) }),
  message: z.preprocess(emptyToUndefined, z.string().trim().max(2000, "Message is too long.").optional()),
});

export type LeadInput = z.infer<typeof contactSchema>;
export type FieldErrors = Partial<Record<"name" | "phone" | "email" | "interest" | "message", string>>;

export type LeadResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

const fields = ["name", "phone", "email", "interest", "message"] as const;

/** Reads the form fields from FormData (or any object), turning missing ones into empty strings. */
export function readFields(source: FormData | Record<string, unknown>): Record<string, string> {
  const get = (k: string) => (source instanceof FormData ? source.get(k) : source[k]);
  return Object.fromEntries(fields.map((k) => [k, typeof get(k) === "string" ? (get(k) as string) : ""]));
}

export function validateLead(
  source: LeadSource,
  raw: Record<string, string>
): { ok: true; data: LeadInput } | { ok: false; fieldErrors: FieldErrors } {
  const schema = source === "contact" ? contactSchema : counselingSchema;
  const parsed = schema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data as LeadInput };
  const fieldErrors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof FieldErrors | undefined;
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, fieldErrors };
}
