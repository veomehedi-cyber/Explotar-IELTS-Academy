import { AdminNav } from "@/components/admin/admin-nav";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Explotar IELTS Academy", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, user } = await requireAdmin();
  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">Admin panel</p>
        <p className="text-sm text-slate-500">Signed in as {profile?.full_name || user.email}</p>
      </div>
      <AdminNav />
      {!user.factors?.some((f) => f.status === "verified") && (
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Your account is protected by a password only. <Link href="/admin/security" className="font-semibold underline">Turn on two-step login</Link>
        </p>
      )}
      <div className="mt-8">{children}</div>
    </div>
  );
}
