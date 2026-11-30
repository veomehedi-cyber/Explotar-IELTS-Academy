import type { Metadata } from "next";
import Image from "next/image";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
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
    <div className="container-page py-8 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="mb-5 flex items-center gap-3">
            {avatar ? (
              <Image src={avatar} alt="" width={44} height={44} unoptimized className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-lg font-bold text-white" aria-hidden>
                {name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-950">{name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <DashboardNav isAdmin={profile?.role === "admin"} />
        </aside>
        <div className="min-w-0" data-dashboard-content>{children}</div>
      </div>
    </div>
  );
}
