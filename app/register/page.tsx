import type { Metadata } from "next";
import { isGoogleLoginEnabled } from "@/lib/auth/providers";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthShell, TextLink } from "@/components/auth/shared";
import { getSessionUser, safeNext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create account | Explotar IELTS Academy",
  description: "Create a free Explotar student account to take mock tests and follow your course progress.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function RegisterPage(props: { searchParams: Promise<{ next?: string }> }) {
  const searchParams = await props.searchParams;
  const next = safeNext(searchParams.next);
  if (await getSessionUser()) redirect(next);

  return (
    <AuthShell
      eyebrow="Student account"
      title="Create your account"
      subtitle="Free mock tests, your class schedule and your band progress in one place."
      footer={<>Already have an account? <TextLink href={`/login${searchParams.next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</TextLink></>}
    >
      <RegisterForm next={next} google={await isGoogleLoginEnabled()} />
    </AuthShell>
  );
}
