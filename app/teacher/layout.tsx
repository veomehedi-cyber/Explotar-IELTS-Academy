import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { TeacherNav } from "@/components/teacher/teacher-nav";
import { requireTeacher } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Teacher panel | Explotar IELTS Academy", template: "%s | Explotar Teacher" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { profile, user } = await requireTeacher("/teacher");
  const name = profile?.full_name || user.email || "Teacher";
  return (
    <div className="bg-slate-100 lg:grid lg:min-h-[80vh] lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="bg-[#0f1b3d] p-3 text-white lg:sticky lg:top-[76px] lg:h-[calc(100vh-76px)] lg:p-4">
        <div className="mb-3 hidden items-center gap-3 px-2 lg:flex">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
            <GraduationCap size={20} aria-hidden />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0f1b3d]" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            <p className="text-xs text-white/60">{profile?.role === "admin" ? "Admin" : "Teacher"} · Trainer</p>
          </div>
        </div>
        <TeacherNav />
        <div className="mt-4 hidden border-t border-white/10 pt-4 text-sm lg:block">
          <Link href="/mock-test" className="block rounded-xl px-3.5 py-2 text-white/70 hover:bg-white/10 hover:text-white">Use as student →</Link>
          {profile?.role === "admin" && <Link href="/admin" className="block rounded-xl px-3.5 py-2 text-white/70 hover:bg-white/10 hover:text-white">Admin panel →</Link>}
        </div>
      </aside>
      <div className="container-page min-w-0 py-6 lg:px-8 lg:py-8">{children}</div>
    </div>
  );
}
