import Link from "next/link";
import { BookOpen, ClipboardCheck, ExternalLink, Headphones, Mic, PenLine, Settings2, Tags, Users } from "lucide-react";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { btn, btnGhost } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const SKILLS = [
  { key: "listening", label: "Listening", Icon: Headphones, tone: "from-sky-500 to-blue-600" },
  { key: "reading", label: "Reading", Icon: BookOpen, tone: "from-emerald-500 to-green-600" },
  { key: "writing", label: "Writing", Icon: PenLine, tone: "from-orange-400 to-orange-600" },
  { key: "speaking", label: "Speaking", Icon: Mic, tone: "from-pink-500 to-rose-600" },
];

export default async function MockTestAdmin() {
  const { supabase } = await requireAdmin("/admin/mock-test");
  const [{ data: sets }, mocks, publishedMocks, questions, students] = await Promise.all([
    supabase.from("practice_sets").select("skill, status"),
    supabase.from("portal_mock_tests").select("id", { count: "exact", head: true }),
    supabase.from("portal_mock_tests").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("set_questions").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
  ]);
  const by = (skill: string, published?: boolean) => (sets ?? []).filter((s) => s.skill === skill && (published === undefined || (s.status === "published") === published)).length;

  return (
    <>
      <MockAdminTabs />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mock Test portal</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">Everything students see under Mock Test is controlled here: practice sets and their questions, mock tests, sources and categories, which sections are open, band tables and student access.</p>
        </div>
        <Link href="/mock-test" target="_blank" className={btnGhost}><ExternalLink size={15} aria-hidden /> Open in new tab</Link>
      </div>

      <Link href="/mock-test" className="group mt-6 flex flex-wrap items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-800 p-5 text-white shadow-lg transition hover:shadow-xl sm:p-6">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl" aria-hidden>✏️</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">Edit the portal live</span>
          <span className="block text-sm text-white/75">Open the same portal students see, with <b>Add new</b>, <b>Edit</b> and <b>Upload PDF</b> buttons in every section: Practice (each Section / Passage / Task / Part), Full mock tests and Sectional tests.</span>
        </span>
        <span className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-indigo-950 transition group-hover:scale-[1.03]">Open portal →</span>
      </Link>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SKILLS.map(({ key, label, Icon, tone }) => (
          <Link key={key} href={`/admin/practice_sets?q=`} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white`}><Icon size={19} aria-hidden /></span>
            <p className="mt-3 text-sm font-semibold text-slate-600">{label} sets</p>
            <p className="text-3xl font-bold">{by(key)}</p>
            <p className="text-xs text-slate-500">{by(key, true)} published · {by(key, false)} draft</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Questions", questions.count ?? 0, "/admin/practice_sets"],
          ["Mock tests", mocks.count ?? 0, "/admin/portal_mock_tests"],
          ["Published mock tests", publishedMocks.count ?? 0, "/admin/portal_mock_tests?status=published"],
          ["Students", students.count ?? 0, "/admin/students"],
        ].map(([l, n, h]) => (
          <Link key={String(l)} href={String(h)} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300">
            <p className="text-3xl font-bold text-indigo-700">{n}</p>
            <p className="text-sm text-slate-600">{l}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold">Quick actions</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["/admin/practice_sets/new", "New practice set", "Listening section, Reading passage, Writing task or Speaking part, with its questions.", BookOpen],
          ["/admin/portal_mock_tests/new", "New mock test", "Full or sectional test built from practice sets, with timing and attempts.", ClipboardCheck],
          ["/admin/mock-test/import", "Upload a test", "Listening, Reading, Writing or Speaking: upload the PDF (and MP3) and it is published.", BookOpen],
          ["/admin/portal_tags", "Sources & categories", "Labels like Prediction or Recent Exam used in filters.", Tags],
          ["/admin/mock-test/settings", "Portal settings", "Open or close sections, welcome text, notice and band tables.", Settings2],
          ["/admin/mock-test/results", "Test results", "Every submitted test: student, score, right and wrong answers.", ClipboardCheck],
          ["/admin/students", "Students & access", "Plans, access end dates, suspend, make teachers.", Users],
        ].map(([href, title, text, Icon]) => {
          const I = Icon as typeof BookOpen;
          return (
            <Link key={String(href)} href={String(href)} className="group flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><I size={19} aria-hidden /></span>
              <span><span className="block font-bold group-hover:text-indigo-700">{String(title)}</span><span className="text-sm text-slate-600">{String(text)}</span></span>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-slate-500">
        The old mock tests and practice library are hidden from the website but kept: <Link href="/admin/mock_tests" className="font-semibold text-primary underline">old mock tests</Link> · <Link href="/admin/practice_tests" className="font-semibold text-primary underline">old practice library</Link>.
      </p>
      <div className="mt-6"><Link href="/admin/practice_sets/new" className={btn}>+ Add your first practice set</Link></div>
    </>
  );
}
