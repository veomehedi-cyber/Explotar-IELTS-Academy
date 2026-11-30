import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Explotar IELTS Academy", robots: { index: false, follow: false } };

const nav = [
  ["/admin", "Dashboard"],
  ["/admin/leads", "Leads"],
  ["/admin/stories", "Success stories"],
  ["/admin/reviews", "Reviews"],
  ["/admin/posts", "Blog"],
  ["/admin/content", "Courses & resources"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="container-page py-8">
      <nav aria-label="Admin" className="mb-8 flex flex-wrap gap-2 border-b pb-4">
        {nav.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold hover:bg-slate-200">
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
