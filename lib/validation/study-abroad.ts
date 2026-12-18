// The study abroad profile form: one list drives the public form, the saved lead text and
// the admin form builder. PROFILE_GROUPS is the default; admins can save their own version
// (site_settings key "study_abroad_form"), which sanitizeProfileForm() checks.
export const FIELD_TYPES = ["text", "tel", "email", "date", "number", "select", "textarea"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
/** Name and mobile are always shown and required: a lead cannot be saved without them. */
export const LOCKED_FIELDS = ["name", "phone"] as const;

export type ProfileField = {
  name: string;
  label: string;
  type?: FieldType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  max?: number;
  wide?: boolean;
  hidden?: boolean;
};

export type ProfileGroup = { title: string; bn: string; optional?: boolean; hidden?: boolean; fields: ProfileField[] };

const YEARS = Array.from({ length: 21 }, (_, i) => String(new Date().getFullYear() + 1 - i));
const COUNTRIES = ["United Kingdom", "Canada", "Australia", "USA", "Ireland", "Germany", "Other Europe", "Malaysia", "Japan", "South Korea", "New Zealand", "Not sure yet"];

const schoolFields = (p: string, groups: string[], boards: string[]): ProfileField[] => [
  { name: `${p}_board`, label: "Board / curriculum", type: "select", options: boards },
  { name: `${p}_group`, label: "Group", type: "select", options: groups },
  { name: `${p}_year`, label: "Passing year", type: "select", options: YEARS },
  { name: `${p}_gpa`, label: "Result (GPA / grade)", placeholder: "e.g. 5.00 or A*A B", max: 30 },
  { name: `${p}_institution`, label: "School / college name", max: 120, wide: true },
];

const degreeFields = (p: string): ProfileField[] => [
  { name: `${p}_subject`, label: "Subject / department", placeholder: "e.g. BBA, CSE, English", max: 80 },
  { name: `${p}_institution`, label: "University / college", max: 120 },
  { name: `${p}_cgpa`, label: "CGPA / result", placeholder: "e.g. 3.45 out of 4", max: 30 },
  { name: `${p}_year`, label: "Passing year (or expected)", type: "select", options: YEARS },
];

const BOARDS = ["Dhaka", "Sylhet", "Chattogram", "Cumilla", "Rajshahi", "Jashore", "Barishal", "Dinajpur", "Mymensingh", "Madrasah", "Technical", "English medium (O/A Level)"];

export const PROFILE_GROUPS: ProfileGroup[] = [
  {
    title: "Personal information", bn: "ব্যক্তিগত তথ্য",
    fields: [
      { name: "name", label: "Full name (as in passport)", required: true, max: 100 },
      { name: "phone", label: "Mobile number", type: "tel", required: true, placeholder: "01XXXXXXXXX", max: 20 },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", placeholder: "If different", max: 20 },
      { name: "email", label: "Email", type: "email", placeholder: "you@example.com", max: 254 },
      { name: "dob", label: "Date of birth", type: "date" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Prefer not to say"] },
      { name: "address", label: "Present address (district / upazila)", placeholder: "e.g. Sreemangal, Moulvibazar", max: 150, wide: true },
    ],
  },
  {
    title: "Current education", bn: "বর্তমান শিক্ষাগত অবস্থা",
    fields: [
      { name: "level_now", label: "Highest education now", type: "select", required: true,
        options: ["SSC / O Level", "HSC / A Level (running)", "HSC / A Level (completed)", "Diploma", "Bachelor's (running)", "Bachelor's (completed)", "Master's (running)", "Master's (completed)"] },
      { name: "study_gap", label: "Study gap (if any)", placeholder: "e.g. 2 years — job", max: 100 },
    ],
  },
  { title: "SSC / O Level", bn: "এসএসসি / ও লেভেল", fields: schoolFields("ssc", ["Science", "Business Studies", "Humanities", "Other"], BOARDS) },
  { title: "HSC / A Level / Diploma", bn: "এইচএসসি / এ লেভেল / ডিপ্লোমা", optional: true, fields: schoolFields("hsc", ["Science", "Business Studies", "Humanities", "Diploma (polytechnic)", "Other"], BOARDS) },
  { title: "Bachelor's degree", bn: "স্নাতক", optional: true, fields: degreeFields("bachelor") },
  { title: "Master's degree", bn: "স্নাতকোত্তর", optional: true, fields: degreeFields("master") },
  {
    title: "English proficiency", bn: "ইংরেজি দক্ষতা",
    fields: [
      { name: "english_test", label: "English test", type: "select", options: ["IELTS Academic", "IELTS UKVI", "PTE Academic", "TOEFL iBT", "Duolingo", "Not taken yet", "Medium of Instruction (MOI)"] },
      { name: "english_score", label: "Overall score", placeholder: "e.g. 6.5", max: 20 },
      { name: "english_bands", label: "Module scores (L / R / W / S)", placeholder: "e.g. 7 / 6.5 / 6 / 6.5", max: 40 },
      { name: "english_date", label: "Test date (or planned)", placeholder: "e.g. March 2027", max: 40 },
    ],
  },
  {
    title: "Study plan", bn: "পড়াশোনার পরিকল্পনা",
    fields: [
      { name: "country", label: "Preferred country", type: "select", required: true, options: COUNTRIES },
      { name: "country2", label: "Second choice country", type: "select", options: COUNTRIES },
      { name: "target_level", label: "Want to study", type: "select", required: true, options: ["Foundation / Pathway", "Diploma", "Bachelor's", "Master's", "PhD"] },
      { name: "target_subject", label: "Preferred subject", placeholder: "e.g. Data Science", max: 80 },
      { name: "intake", label: "Planned intake", placeholder: "e.g. September 2027", max: 40 },
      { name: "budget", label: "Yearly budget (tuition + living)", type: "select",
        options: ["Below 10 lakh BDT", "10–20 lakh BDT", "20–30 lakh BDT", "30–40 lakh BDT", "Above 40 lakh BDT", "Need scholarship"] },
    ],
  },
  {
    title: "Other information", bn: "অন্যান্য তথ্য",
    fields: [
      { name: "passport", label: "Passport", type: "select", options: ["Yes, valid passport", "Applied", "No passport yet"] },
      { name: "refusal", label: "Any previous visa refusal?", type: "select", options: ["No", "Yes"] },
      { name: "work", label: "Work experience", placeholder: "e.g. 1 year, sales executive", max: 100 },
      { name: "session", label: "Preferred counselling", type: "select", options: ["At the campus", "Online (video call)", "Phone call"] },
      { name: "notes", label: "Anything else we should know?", type: "textarea", max: 400, wide: true },
    ],
  },
];

/** Groups and fields a student actually sees. */
export function visibleGroups(groups: ProfileGroup[]): ProfileGroup[] {
  return groups
    .filter((g) => !g.hidden)
    .map((g) => ({ ...g, fields: g.fields.filter((f) => !f.hidden) }))
    .filter((g) => g.fields.length);
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * Checks a form definition (from the admin builder or the database). Returns the cleaned
 * groups, or an error message for the admin. Name and mobile are put back if removed.
 */
export function sanitizeProfileForm(raw: unknown): { groups?: ProfileGroup[]; error?: string } {
  if (!Array.isArray(raw)) return { error: "The form could not be read." };
  const used = new Set<string>();
  const groups: ProfileGroup[] = [];
  for (const g of raw.slice(0, 30)) {
    if (!g || typeof g !== "object") continue;
    const title = str(g.title, 80);
    if (!title) return { error: "Every section needs a title." };
    const fields: ProfileField[] = [];
    for (const f of Array.isArray(g.fields) ? g.fields.slice(0, 40) : []) {
      if (!f || typeof f !== "object") continue;
      const label = str(f.label, 100);
      if (!label) return { error: `A question in “${title}” has no text.` };
      const type: FieldType = FIELD_TYPES.includes(f.type) ? f.type : "text";
      let name = str(f.name, 40).toLowerCase().replace(/[^a-z0-9_]/g, "");
      if (!name || used.has(name)) {
        const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 24) || "q";
        name = base; let i = 2;
        while (used.has(name)) name = `${base}_${i++}`;
      }
      used.add(name);
      const field: ProfileField = { name, label, type };
      if (type === "select") {
        const options = Array.from(new Set((Array.isArray(f.options) ? f.options : []).map((o: unknown) => str(o, 80)).filter(Boolean))).slice(0, 60) as string[];
        if (!options.length) return { error: `“${label}” is a choice question but has no options.` };
        field.options = options;
      }
      const placeholder = str(f.placeholder, 80);
      if (placeholder && type !== "select" && type !== "date") field.placeholder = placeholder;
      field.max = type === "textarea" ? 600 : type === "email" ? 254 : 150;
      if (f.required) field.required = true;
      if (f.wide || type === "textarea") field.wide = true;
      if (f.hidden) field.hidden = true;
      if ((LOCKED_FIELDS as readonly string[]).includes(name)) { field.required = true; delete field.hidden; }
      fields.push(field);
    }
    groups.push({ title, bn: str(g.bn, 80), ...(g.optional ? { optional: true } : {}), ...(g.hidden ? { hidden: true } : {}), fields });
  }
  if (!groups.length) return { error: "Add at least one section." };
  // Put name / mobile back at the top if they were deleted, and keep their section visible.
  for (const n of [...LOCKED_FIELDS].reverse()) {
    if (!used.has(n)) {
      const d = PROFILE_GROUPS[0].fields.find((f) => f.name === n)!;
      groups[0].fields.unshift({ ...d });
    }
  }
  for (const g of groups) if (g.fields.some((f) => (LOCKED_FIELDS as readonly string[]).includes(f.name))) { delete g.hidden; delete g.optional; }
  if (groups.reduce((n, g) => n + g.fields.length, 0) > 200) return { error: "Too many questions (max 200)." };
  return { groups };
}
