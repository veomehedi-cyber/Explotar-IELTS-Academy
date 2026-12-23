import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getSessionUser, safeNext } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Admin login | Explotar IELTS Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage(props: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const searchParams = await props.searchParams;
  const next = safeNext(searchParams.next, "/admin");
  const session = await getSessionUser();
  if (session && session.profile?.role === "admin" && !session.codePending) redirect(next);

  const notAdmin = Boolean(session && !session.codePending) || searchParams.error === "not-admin";

  return (
    <section className="container-page max-w-md py-14 sm:py-20">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white"><ShieldCheck aria-hidden /></span>
      <p className="mt-5 text-sm font-bold uppercase tracking-[.18em] text-primary">Admin panel</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-950">Admin sign in</h1>
      <p className="mb-8 mt-3 text-slate-600">For Explotar staff only. Student accounts cannot open the admin panel.</p>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
        <AdminLoginForm next={next} notAdmin={notAdmin} codePending={Boolean(session?.codePending)} />
      </div>
    </section>
  );
}
