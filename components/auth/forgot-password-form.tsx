"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Field, friendlyAuthError, isEmail, Message, SubmitButton, type FormMessage } from "./shared";

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<FormMessage>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") || "").trim();
    if (!isEmail(email)) return setMessage({ type: "error", text: "Enter a valid email address." });

    setPending(true);
    setMessage(null);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      // The link signs the user in through /auth/callback, then opens /reset-password.
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setPending(false);
    if (error) return setMessage({ type: "error", text: friendlyAuthError(error) });
    // Same message whether or not the email exists, so accounts cannot be discovered this way.
    setMessage({ type: "ok", text: "If an account exists for that email, a reset link is on its way. Check your inbox (and spam)." });
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="email" label="Email" type="email" autoComplete="email" disabled={pending} />
      <Message message={message} />
      <SubmitButton pending={pending}>Send reset link</SubmitButton>
    </form>
  );
}
