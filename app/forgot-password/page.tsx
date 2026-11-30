import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { AuthShell, TextLink } from "@/components/auth/shared";

export const metadata: Metadata = {
  title: "Forgot password | Explotar IELTS Academy",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Reset password"
      title="Forgot your password?"
      subtitle="Enter the email you signed up with and we'll send you a link to set a new password."
      footer={<>Remembered it? <TextLink href="/login">Back to sign in</TextLink></>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
