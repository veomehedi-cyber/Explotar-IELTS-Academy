// The study abroad profile form: one list drives both the form and the saved lead text.
export type ProfileField = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "date" | "select" | "textarea" | "number";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  max?: number;
  wide?: boolean;
};

export type ProfileGroup = { title: string; bn: string; optional?: boolean; fields: ProfileField[] };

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

export const PROFILE_FIELDS = PROFILE_GROUPS.flatMap((g) => g.fields);
