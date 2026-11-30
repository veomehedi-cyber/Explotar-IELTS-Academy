"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { googleLoginEnabled } from "@/lib/supabase/env";
import { Divider, Field, friendlyAuthError, GoogleButton, isEmail, Message, SubmitButton, type FormMessage } from "./shared";

export function RegisterForm({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [message, setMessage] = useState<FormMessage>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    const fullName = String(data.get("full_name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const confirm = String(data.get("confirm_password") || "");

    if (fullName.length < 2 || fullName.length > 100) return setMessage({ type: "error", text: "Please enter your full name." });
    if (!isEmail(email)) return setMessage({ type: "error", text: "Enter a valid email address." });
    if (password.length < 8) return setMessage({ type: "error", text: "Password must be at least 8 characters." });
    if (password !== confirm) return setMessage({ type: "error", text: "The two passwords do not match." });

    setPending(true);
    setMessage(null);
    const { data: res, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        // Read by the handle_new_user() trigger to fill profiles.full_name.
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setPending(false);

    if (error) return setMessage({ type: "error", text: friendlyAuthError(error) });
    // Supabase returns a user with no identities when the email is already registered.
    if (res.user && res.user.identities?.length === 0) {
      return setMessage({ type: "error", text: "An account with this email already exists. Try signing in." });
    }
    if (res.session) {
      // Email confirmation is turned off in Supabase: the user is signed in right away.
      window.location.assign(next);
      return;
    }
    setDone(email);
  }

  if (done) {
    return (
      <div role="status" className="space-y-3 text-center">
        <p className="text-lg font-bold text-slate-950">Check your email</p>
        <p className="text-slate-600">
          We sent a confirmation link to <span className="font-semibold text-slate-900">{done}</span>. Click it to activate your
          account, then you&apos;ll land on your dashboard.
        </p>
      </div>
    );
  }

  return (
    <>
      {googleLoginEnabled && (
        <>
          <GoogleButton next={next} onError={setMessage} />
          <Divider />
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field id="full_name" label="Full name" autoComplete="name" maxLength={100} disabled={pending} />
        <Field id="email" label="Email" type="email" autoComplete="email" disabled={pending} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" minLength={8} disabled={pending} />
        <Field id="confirm_password" label="Confirm password" type="password" autoComplete="new-password" disabled={pending} />
        <Message message={message} />
        <SubmitButton pending={pending}>Create account</SubmitButton>
      </form>
    </>
  );
}
