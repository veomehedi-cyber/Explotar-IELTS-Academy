"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Field, friendlyAuthError, isEmail, Message, SubmitButton, type FormMessage } from "@/components/auth/shared";

export function AdminLoginForm({ next, notAdmin }: { next: string; notAdmin: boolean }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<FormMessage>(
    notAdmin ? { type: "error", text: "This account is not an admin. Sign in with an admin account." } : null
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    if (!isEmail(email)) return setMessage({ type: "error", text: "Enter a valid email address." });
    if (!password) return setMessage({ type: "error", text: "Enter your password." });

    setPending(true);
    setMessage(null);
    const supabase = createClient();
    const { data: auth, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !auth.user) {
      setMessage({ type: "error", text: friendlyAuthError(error) });
      setPending(false);
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      setMessage({ type: "error", text: "This account is not an admin. Student accounts cannot open the admin panel." });
      setPending(false);
      return;
    }
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="email" label="Admin email" type="email" autoComplete="username" disabled={pending} />
      <Field id="password" label="Password" type="password" autoComplete="current-password" disabled={pending} />
      <Message message={message} />
      <SubmitButton pending={pending}>Sign in to admin</SubmitButton>
    </form>
  );
}
