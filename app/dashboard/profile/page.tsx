import type { Metadata } from "next";
import { PasswordForm } from "@/components/auth/password-form";
import { Card, PageTitle } from "@/components/dashboard/ui";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { user, profile } = await requireUser("/dashboard/profile");
  const providers = (user.app_metadata?.providers as string[] | undefined) ?? [user.app_metadata?.provider ?? "email"];
  const hasPassword = providers.includes("email");

  return (
    <>
      <PageTitle title="Profile" subtitle="Your details and sign-in settings." />
      <div className="space-y-6">
        <Card title="Personal details">
          <ProfileForm profile={profile} email={user.email ?? ""} />
        </Card>

        <Card title={hasPassword ? "Change password" : "Set a password"}>
          <p className="mb-5 text-sm text-slate-600">
            {providers.includes("google") && "You sign in with Google. "}
            {hasPassword
              ? "Choose a new password of at least 8 characters."
              : "Add a password if you also want to sign in with your email address."}
          </p>
          <div className="max-w-md">
            <PasswordForm submitLabel={hasPassword ? "Update password" : "Set password"} />
          </div>
        </Card>
      </div>
    </>
  );
}
