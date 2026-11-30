"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Field, friendlyAuthError, Message, SubmitButton, type FormMessage } from "./shared";

/** Sets a new password for the signed-in user. Used by /reset-password and /dashboard/profile. */
export function PasswordForm({ redirectTo, submitLabel = "Update password" }: { redirectTo?: string; submitLabel?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<FormMessage>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("new_password") || "");
    const confirm = String(data.get("confirm_new_password") || "");
    if (password.length < 8) return setMessage({ type: "error", text: "Password must be at least 8 characters." });
    if (password !== confirm) return setMessage({ type: "error", text: "The two passwords do not match." });

    setPending(true);
    setMessage(null);
    const { error } = await createClient().auth.updateUser({ password });
    setPending(false);
    if (error) return setMessage({ type: "error", text: friendlyAuthError(error) });

    form.reset();
    if (redirectTo) {
      router.replace(redirectTo);
      router.refresh();
    } else {
      setMessage({ type: "ok", text: "Password updated." });
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="new_password" label="New password" type="password" autoComplete="new-password" minLength={8} disabled={pending} />
      <Field id="confirm_new_password" label="Confirm new password" type="password" autoComplete="new-password" disabled={pending} />
      <Message message={message} />
      <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
    </form>
  );
}
