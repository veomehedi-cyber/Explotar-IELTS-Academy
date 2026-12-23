import Link from "next/link";
import { notFound } from "next/navigation";
import { Hammer } from "lucide-react";
import { TEACHER_LINKS } from "@/components/teacher/teacher-nav";

/** Teacher sections that are not built yet. */
export default async function TeacherComingSoon(props: { params: Promise<{ section: string[] }> }) {
  const params = await props.params;
  const item = TEACHER_LINKS.find((l) => l.href === `/teacher/${params.section[0]}`);
  if (!item || params.section.length > 1) notFound();
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center sm:p-12">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><Hammer size={26} aria-hidden /></span>
      <h1 className="mt-4 text-2xl font-bold">{item.label}</h1>
      <p className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">Coming soon</p>
      <div className="mt-6"><Link href="/teacher" className="font-semibold text-primary">← Back to dashboard</Link></div>
    </div>
  );
}
