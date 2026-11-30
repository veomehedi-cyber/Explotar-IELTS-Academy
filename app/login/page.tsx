import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getSessionUser, safeNext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Login | Explotar IELTS Academy",
  description: "Sign in or create a student account to take mock tests and track your results.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safeNext(searchParams.next);
  if (await getSessionUser()) redirect(next);
  return (
    <section className="container-page max-w-md py-14 sm:py-20">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">Student account</p>
      <h1 className="mt-3 font-bangla text-3xl font-bold text-slate-950">Welcome to Explotar</h1>
      <p className="mt-3 mb-8 text-slate-600">Sign in to take mock tests and see your past results.</p>
      <AuthForm next={next} initialError={searchParams.error === "confirm" ? "That confirmation link is invalid or expired. Please sign in or try again." : undefined} />
    </section>
  );
}
