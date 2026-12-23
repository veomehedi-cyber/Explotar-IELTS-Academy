"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { verifyTwoStepCode } from "@/lib/auth/two-step";
import { Field, friendlyAuthError, isEmail, Message, SubmitButton, type FormMessage } from "@/components/auth/shared";

export function AdminLoginForm({ next, notAdmin, codePending }: { next: string; notAdmin: boolean; codePending: boolean }) {
  const [pending, setPending] = useState(false);
  const [step, setStep] = useState<"password" | "code">(codePending ? "code" : "password");
  const [message, setMessage] = useState<FormMessage>(
    notAdmin ? { type: "error", text: "This account is not an admin. Sign in with an admin account." } : null
  );

  const fail = (text: string) => { setMessage({ type: "error", text }); setPending(false); };

  async function onPassword(e: React.FormEvent<HTMLFormElement>) {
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
    if (error || !auth.user) return fail(friendlyAuthError(error));
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      return fail("This account is not an admin. Student accounts cannot open the admin panel.");
    }
    if (auth.user.factors?.some((f) => f.status === "verified")) {
      setStep("code");
      setPending(false);
      return;
    }
    window.location.assign(next);
  }

  async function onCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const code = String(new FormData(e.currentTarget).get("code") || "").replace(/\s/g, "");
    if (!/^\d{6}$/.test(code)) return setMessage({ type: "error", text: "Enter the 6-digit code from your app." });
    setPending(true);
    setMessage(null);
    const supabase = createClient();
    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp[0];
    if (listError || !factor) return fail("Please sign in again.");
    const problem = await verifyTwoStepCode(supabase, factor.id, code);
    if (problem) return fail(problem);
    window.location.assign(next);
  }

  async function startOver() {
    await createClient().auth.signOut();
    window.location.assign("/admin/login");
  }

  if (step === "code") {
    return (
      <form onSubmit={onCode} noValidate className="space-y-5">
        <p className="text-sm text-slate-600">Open Google Authenticator on your phone and enter the code for Explotar.</p>
        <Field id="code" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus disabled={pending} />
        <Message message={message} />
        <SubmitButton pending={pending}>Confirm code</SubmitButton>
        <button type="button" onClick={startOver} className="w-full text-sm font-semibold text-slate-600 underline">Use another account</button>
      </form>
    );
  }

  return (
    <form onSubmit={onPassword} noValidate className="space-y-5">
      <Field id="email" label="Admin email" type="email" autoComplete="username" disabled={pending} />
      <Field id="password" label="Password" type="password" autoComplete="current-password" disabled={pending} />
      <Message message={message} />
      <SubmitButton pending={pending}>Sign in to admin</SubmitButton>
    </form>
  );
}
