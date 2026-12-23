import type { Metadata } from "next";
import { isGoogleLoginEnabled } from "@/lib/auth/providers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { AuthShell, TextLink, type FormMessage } from "@/components/auth/shared";
import { getSessionUser, safeNext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Login | Explotar IELTS Academy",
  description: "Sign in to your Explotar student dashboard: courses, classes and mock test results.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  confirm: "That link is invalid or has expired. Please sign in, or request a new link.",
  oauth: "Google sign-in was cancelled or failed. Please try again.",
};

export default async function LoginPage(
  props: { searchParams: Promise<{ next?: string; error?: string; reset?: string }> }
) {
  const searchParams = await props.searchParams;
  const next = safeNext(searchParams.next);
  if (await getSessionUser()) redirect(next);

  const initial: FormMessage = searchParams.error && ERRORS[searchParams.error]
    ? { type: "error", text: ERRORS[searchParams.error] }
    : null;

  return (
    <AuthShell
      eyebrow="Student login"
      title="Login to your dashboard"
      subtitle="Sign in to see your courses, upcoming classes and mock test scores."
      footer={<>New to Explotar? <TextLink href={`/register${searchParams.next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</TextLink></>}
    >
      <LoginForm next={next} initialMessage={initial} google={await isGoogleLoginEnabled()} />
    </AuthShell>
  );
}
