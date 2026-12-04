import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { parseCsv } from "@/lib/csv";
import { listBatches, saveResults, storageMode, type ResultRow } from "@/lib/results";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { toAsciiDigits } from "@/lib/bn";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdmin()) return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  return NextResponse.json({ mode: storageMode(), batches: await listBatches() });
}

/**
 * CSV ফরম্যাট (স্প্রেডশিটের মতো):
 *   roll,name,বিষয়-১,বিষয়-২,...
 *   100001,শিক্ষার্থীর নাম,24,27,...
 * টেকনোলজি, পর্ব, সেশন ও পূর্ণমান ফর্ম থেকে আসে।
 */
export async function POST(req: Request) {
  if (!isAdmin()) return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "অনুরোধ পড়া যায়নি।" }, { status: 400 });

  const technology = String(body.technology ?? "");
  const semester = Number(body.semester);
  const session = String(body.session ?? "").trim();
  const fullMarks = Number(toAsciiDigits(String(body.fullMarks ?? "")));
  const dryRun = Boolean(body.dryRun);

  if (!TECHNOLOGIES.some((t) => t.slug === technology)) return NextResponse.json({ error: "টেকনোলজি নির্বাচন করুন।" }, { status: 400 });
  if (!(semester >= 1 && semester <= 8)) return NextResponse.json({ error: "পর্ব নির্বাচন করুন।" }, { status: 400 });
  if (!session) return NextResponse.json({ error: "সেশন লিখুন (যেমন ২০২৪-২৫)।" }, { status: 400 });
  if (!(fullMarks > 0 && fullMarks <= 100)) return NextResponse.json({ error: "প্রতি বিষয়ের পূর্ণমান ১ থেকে ১০০-এর মধ্যে দিন।" }, { status: 400 });

  const table = parseCsv(String(body.csv ?? ""));
  if (table.length < 2) return NextResponse.json({ error: "CSV-তে হেডার ও অন্তত একজন শিক্ষার্থীর সারি থাকতে হবে।" }, { status: 400 });
  const [header, ...lines] = table;
  const subjects = header.slice(2).map((s) => s.trim());
  if (!subjects.length || subjects.some((s) => !s)) return NextResponse.json({ error: "হেডারের তৃতীয় কলাম থেকে বিষয়ের নাম দিতে হবে।" }, { status: 400 });

  const rows: ResultRow[] = [];
  const problems: string[] = [];
  lines.forEach((cells, i) => {
    const line = i + 2;
    const roll = toAsciiDigits(cells[0] ?? "").trim();
    const name = (cells[1] ?? "").trim();
    if (!/^\d{4,10}$/.test(roll)) { problems.push(`সারি ${line}: রোল নম্বর সঠিক নয়`); return; }
    if (!name) { problems.push(`সারি ${line}: নাম নেই`); return; }
    subjects.forEach((subject, j) => {
      const raw = toAsciiDigits(cells[j + 2] ?? "").trim();
      if (raw === "" || raw === "-") return; // অনুপস্থিত বা প্রযোজ্য নয়
      const marks = Number(raw);
      if (!Number.isFinite(marks) || marks < 0 || marks > fullMarks) { problems.push(`সারি ${line}, ${subject}: নম্বর "${cells[j + 2]}" সঠিক নয়`); return; }
      rows.push({ roll, student_name: name, technology, semester, session, subject, marks, full_marks: fullMarks });
    });
  });

  if (problems.length) return NextResponse.json({ error: "CSV-তে ভুল আছে।", problems: problems.slice(0, 20) }, { status: 422 });
  const students = new Set(rows.map((r) => r.roll)).size;
  if (dryRun) return NextResponse.json({ ok: true, preview: { students, subjects, entries: rows.length } });

  try {
    await saveResults(rows);
    return NextResponse.json({ ok: true, saved: { students, subjects, entries: rows.length }, mode: storageMode() });
  } catch (e) {
    return NextResponse.json({ error: "সংরক্ষণ করা যায়নি: " + (e as Error).message }, { status: 500 });
  }
}
