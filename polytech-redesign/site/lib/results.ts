// মিডটার্ম রেজাল্টের ডেটা স্তর।
// SUPABASE_URL ও SUPABASE_SERVICE_ROLE_KEY থাকলে Supabase-এ সংরক্ষণ হয়,
// না থাকলে সার্ভারের মেমরিতে নমুনা ডেটা দিয়ে চলে (শুধু ডেমোর জন্য)।
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type ResultRow = {
  roll: string;
  student_name: string;
  technology: string;
  semester: number;
  session: string;
  subject: string;
  marks: number;
  full_marks: number;
};

export type StudentResult = {
  roll: string;
  student_name: string;
  technology: string;
  semester: number;
  session: string;
  subjects: { subject: string; marks: number; full_marks: number }[];
  total: number;
  full_total: number;
  percent: number;
};

let client: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export const storageMode = () => (db() ? "database" : "demo");

/* ---------- ডেমো স্টোর ---------- */
const DEMO_SUBJECTS = ["ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম", "ডিজিটাল ইলেকট্রনিক্স", "ওয়েব ডিজাইন অ্যান্ড ডেভেলপমেন্ট", "কম্পিউটার আর্কিটেকচার", "গণিত-৪"];
const DEMO_STUDENTS: [string, string, number[]][] = [
  ["100001", "নমুনা শিক্ষার্থী ১", [26, 24, 28, 22, 27]],
  ["100002", "নমুনা শিক্ষার্থী ২", [18, 21, 25, 19, 16]],
  ["100003", "নমুনা শিক্ষার্থী ৩", [29, 27, 30, 26, 28]],
];
type Store = { rows: ResultRow[] };
const g = globalThis as unknown as { __bpiResults?: Store };
function demo(): Store {
  if (!g.__bpiResults) {
    g.__bpiResults = {
      rows: DEMO_STUDENTS.flatMap(([roll, name, marks]) =>
        DEMO_SUBJECTS.map((subject, i) => ({
          roll, student_name: name, technology: "computer", semester: 4, session: "২০২৪-২৫",
          subject, marks: marks[i], full_marks: 30,
        }))
      ),
    };
  }
  return g.__bpiResults;
}

function summarize(rows: ResultRow[]): StudentResult | null {
  if (!rows.length) return null;
  // একই পর্বে একাধিক সেশনের ফল থাকলে সর্বশেষ সেশন দেখানো হয়
  const latest = rows.map((r) => r.session).sort().at(-1)!;
  const rs = rows.filter((r) => r.session === latest);
  const total = rs.reduce((s, r) => s + Number(r.marks), 0);
  const full = rs.reduce((s, r) => s + Number(r.full_marks), 0);
  const f = rs[0];
  return {
    roll: f.roll, student_name: f.student_name, technology: f.technology, semester: f.semester, session: latest,
    subjects: rs.map((r) => ({ subject: r.subject, marks: Number(r.marks), full_marks: Number(r.full_marks) })),
    total, full_total: full, percent: full ? Math.round((total / full) * 1000) / 10 : 0,
  };
}

export async function findResult(roll: string, semester: number): Promise<StudentResult | null> {
  const c = db();
  if (!c) return summarize(demo().rows.filter((r) => r.roll === roll && r.semester === semester));
  const { data, error } = await c
    .from("midterm_results")
    .select("roll, student_name, technology, semester, session, subject, marks, full_marks")
    .eq("roll", roll)
    .eq("semester", semester)
    .order("id", { ascending: true });
  if (error) throw new Error(error.message);
  return summarize((data ?? []) as ResultRow[]);
}

export async function saveResults(rows: ResultRow[]): Promise<number> {
  const c = db();
  if (!c) {
    const store = demo();
    const key = (r: ResultRow) => [r.roll, r.semester, r.session, r.subject].join("|");
    const incoming = new Set(rows.map(key));
    store.rows = store.rows.filter((r) => !incoming.has(key(r))).concat(rows);
    return rows.length;
  }
  const { error } = await c.from("midterm_results").upsert(rows, { onConflict: "roll,semester,session,subject" });
  if (error) throw new Error(error.message);
  return rows.length;
}

export async function listBatches(): Promise<{ technology: string; semester: number; session: string; students: number }[]> {
  const c = db();
  let rows: Pick<ResultRow, "technology" | "semester" | "session" | "roll">[];
  if (!c) rows = demo().rows;
  else {
    const { data, error } = await c.from("midterm_results").select("technology, semester, session, roll").limit(20000);
    if (error) throw new Error(error.message);
    rows = data ?? [];
  }
  const map = new Map<string, { technology: string; semester: number; session: string; rolls: Set<string> }>();
  for (const r of rows) {
    const k = `${r.technology}|${r.semester}|${r.session}`;
    if (!map.has(k)) map.set(k, { technology: r.technology, semester: r.semester, session: r.session, rolls: new Set() });
    map.get(k)!.rolls.add(r.roll);
  }
  return [...map.values()].map(({ rolls, ...b }) => ({ ...b, students: rolls.size }));
}
