"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { googleLoginEnabled } from "@/lib/supabase/env";
import { Divider, Field, friendlyAuthError, GoogleButton, isEmail, Message, SubmitButton, type FormMessage } from "./shared";

export function LoginForm({ next, initialMessage }: { next: string; initialMessage?: FormMessage }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<FormMessage>(initialMessage ?? null);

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
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) {
      setMessage({ type: "error", text: friendlyAuthError(error) });
      setPending(false);
      return;
    }
    // Full page load (not router.replace) so the server reads the new session cookie and no
    // prefetched "signed-out" redirect from the router cache is reused.
    window.location.assign(next);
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
        <Field id="email" label="Email" type="email" autoComplete="email" disabled={pending} />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          disabled={pending}
          aside={<Link href="/forgot-password" className="-my-2 inline-flex min-h-tap items-center text-sm font-semibold text-primary hover:underline">Forgot password?</Link>}
        />
        <Message message={message} />
        <SubmitButton pending={pending}>Sign in</SubmitButton>
      </form>
    </>
  );
}
