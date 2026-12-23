import Link from "next/link";
import { BookOpen, Headphones, Mic, PenLine } from "lucide-react";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { PdfImporter } from "@/components/admin/pdf-importer";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Upload a test | Admin" };

const SKILLS = [
  { key: "listening", label: "Listening", Icon: Headphones, hint: "Recording (MP3) + question paper (PDF)" },
  { key: "reading", label: "Reading", Icon: BookOpen, hint: "PDF with passages and questions" },
  { key: "writing", label: "Writing", Icon: PenLine, hint: "PDF with Task 1 (chart) and Task 2" },
  { key: "speaking", label: "Speaking", Icon: Mic, hint: "PDF with Part 1, 2 and 3" },
] as const;

/** Same upload as in the portal: detect, publish, and teachers mark the answers in Results. */
export default async function ImportPage(props: { searchParams: Promise<{ skill?: string }> }) {
  const searchParams = await props.searchParams;
  await requireAdmin("/admin/mock-test/import");
  const skill = SKILLS.find((s) => s.key === searchParams.skill)?.key ?? "reading";
  return (
    <>
      <MockAdminTabs />
      <h1 className="text-2xl font-bold">Upload a test</h1>
      <p className="mb-5 mt-1 max-w-3xl text-sm text-slate-600">
        Choose the skill and upload. The text and the questions are shown side by side: check them, add the answers and press Publish. With every answer filled in, students
        get their result as soon as they submit; Writing, Speaking and tests with missing answers go to <Link href="/admin/mock-test/results" className="font-semibold text-primary">Results</Link> for a teacher.
      </p>
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Skill">
        {SKILLS.map(({ key, label, Icon, hint }) => (
          <Link key={key} href={`?skill=${key}`} role="tab" aria-selected={skill === key}
            className={`rounded-2xl border-2 bg-white p-3 transition ${skill === key ? "border-indigo-500 shadow-sm" : "border-slate-200 hover:border-slate-300"}`}>
            <span className="flex items-center gap-2 font-bold"><Icon size={17} aria-hidden /> {label}</span>
            <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
          </Link>
        ))}
      </div>
      <PdfImporter key={skill} skill={skill} afterSave={`/mock-test/mock-tests?mode=sectional&skill=${skill}`} />
    </>
  );
}
