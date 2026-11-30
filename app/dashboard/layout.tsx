import type { Metadata } from "next";
import Image from "next/image";
import { DashboardNav, DashboardQuickActions, DashboardTabs } from "@/components/dashboard/dashboard-nav";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Dashboard | Explotar IELTS Academy", template: "%s | Explotar Dashboard" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

// The middleware already sends signed-out visitors to /login. This check is a second lock
// (and loads the profile for the sidebar).
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireUser("/dashboard");
  const name = profile?.full_name || user.email?.split("@")[0] || "Student";
  const avatar = profile?.avatar_url;

  return (
    <div className="container-page py-5 sm:py-10">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-center gap-3 lg:mb-5">
            {avatar ? (
              <Image src={avatar} alt="" width={44} height={44} unoptimized className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-lg font-bold text-white" aria-hidden>
                {name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-950">{name}</p>
              <p className="truncate text-sm text-slate-600">{user.email}</p>
            </div>
            <DashboardQuickActions isAdmin={profile?.role === "admin"} />
          </div>
          <DashboardNav isAdmin={profile?.role === "admin"} />
        </aside>
        <div className="min-w-0" data-dashboard-content>{children}</div>
      </div>
      <DashboardTabs />
    </div>
  );
}
