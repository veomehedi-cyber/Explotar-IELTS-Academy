import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StudentAccessForm } from "@/components/admin/student-access-form";
import { Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { accessLabel } from "@/lib/portal/access";

export const dynamic = "force-dynamic";

export default async function StudentAccessPage(
  props: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { supabase } = await requireAdmin(`/admin/students/${params.id}`);
  const [{ data: p }, { data: plans }, { data: branches }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, phone, role, status, plan_id, branch_id, exam_type, username, access_expires_at, student_code, created_at").eq("id", params.id).maybeSingle(),
    supabase.from("plans").select("id, name, plan_type, duration_days").order("sort_order"),
    supabase.from("branches").select("id, name").order("sort_order"),
  ]);
  if (!p) notFound();
  const until = p.access_expires_at
    ? new Date(p.access_expires_at).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })
    : "";

  return (
    <>
    <MockAdminTabs />
    <div className="max-w-3xl space-y-5">
      <Link href="/admin/students" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"><ArrowLeft size={16} aria-hidden /> Students</Link>
      <div>
        <h1 className="text-2xl font-bold">{p.full_name || "No name yet"}</h1>
        <p className="mt-1 text-sm text-slate-600">{[p.email, p.phone].filter(Boolean).join(" · ")}</p>
        <p className="mt-2 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-mono font-semibold">{p.student_code}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">{accessLabel(p.status, p.access_expires_at)}</span>
        </p>
      </div>
      {searchParams.saved && <Notice>Saved.</Notice>}
      {p.role === "admin" ? (
        <Notice tone="info">This is an admin account. Manage admins under Admins.</Notice>
      ) : (
        <StudentAccessForm
          values={{ id: p.id, role: p.role, status: p.status, plan_id: p.plan_id ?? "", branch_id: p.branch_id ?? "", exam_type: p.exam_type, username: p.username ?? "", access_until: until }}
          plans={(plans ?? []).map((x) => [x.id, `${x.name} (${x.plan_type}, ${x.duration_days} days)`])}
          branches={(branches ?? []).map((x) => [x.id, x.name])}
        />
      )}
    </div>
    </>
  );
}
