import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PasswordForm } from "@/components/auth/password-form";
import { AuthShell, TextLink } from "@/components/auth/shared";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Set a new password | Explotar IELTS Academy",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

// Reached from the password-reset email: /auth/callback signs the user in, then sends them here.
export default async function ResetPasswordPage() {
  const session = await getSessionUser();

  if (!session) {
    return (
      <AuthShell eyebrow="Reset password" title="Link expired" subtitle="This reset link is invalid or has already been used.">
        <Link href="/forgot-password" className="inline-flex w-full items-center justify-center rounded-full bg-primary px-7 py-3.5 font-semibold text-white hover:bg-rose-700">
          Send a new link
        </Link>
      </AuthShell>
    );
  }

  // Two-step login is on: the password can only be changed after the code step.
  if (session.codePending) redirect("/admin/login?next=/reset-password");

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Set a new password"
      subtitle={`For ${session.user.email}. You'll go to your dashboard afterwards.`}
      footer={<TextLink href="/dashboard">Skip for now</TextLink>}
    >
      <PasswordForm redirectTo="/dashboard" submitLabel="Save new password" />
    </AuthShell>
  );
}
