import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Explotar IELTS Academy", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, user } = await requireAdmin();
  return (
    <div className="bg-slate-50">
      <div className="container-page py-6 lg:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">Admin panel</p>
          <p className="text-sm text-slate-500">Signed in as {profile?.full_name || user.email}</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <AdminNav />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
