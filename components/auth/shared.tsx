"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100 disabled:opacity-60";

export type FormMessage = { type: "error" | "ok"; text: string } | null;

export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);

/** Turns Supabase auth errors into plain, friendly text. */
export function friendlyAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : "Something went wrong. Please try again.";
  if (/invalid login credentials/i.test(raw)) return "Wrong email or password.";
  if (/email not confirmed/i.test(raw)) return "Please confirm your email first. Check your inbox for the link.";
  if (/user already registered/i.test(raw)) return "An account with this email already exists. Try signing in.";
  if (/rate limit|too many/i.test(raw)) return "Too many attempts. Please wait a minute and try again.";
  if (/should be different/i.test(raw)) return "Your new password must be different from the old one.";
  return raw;
}

export function AuthShell({ eyebrow, title, subtitle, children, footer }: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section className="container-page max-w-md py-14 sm:py-20">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">{eyebrow}</p>
      <h1 className="mt-3 font-bangla text-3xl font-bold text-slate-950">{title}</h1>
      <p className="mb-8 mt-3 text-slate-600">{subtitle}</p>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">{children}</div>
      {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
    </section>
  );
}

export function Field({ id, label, aside, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; aside?: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
        {aside}
      </div>
      <input id={id} name={id} className={inputClass} {...props} />
    </div>
  );
}

export function Message({ message }: { message: FormMessage }) {
  if (!message) return null;
  return (
    <p
      role={message.type === "error" ? "alert" : "status"}
      className={`rounded-xl p-3 text-sm font-medium ${message.type === "error" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}
    >
      {message.text}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
    >
      {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
      {children}
    </button>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
      <span className="h-px flex-1 bg-slate-200" />
      or
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

/** "Continue with Google". Supabase redirects to Google, then back to /auth/callback. */
export function GoogleButton({ next, onError }: { next: string; onError: (m: FormMessage) => void }) {
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);
    onError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    });
    // On success the browser is already navigating to Google.
    if (error) {
      onError({ type: "error", text: friendlyAuthError(error) });
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={signIn}
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-70"
    >
      {pending ? <Loader2 className="animate-spin" size={18} aria-hidden /> : <GoogleIcon />}
      Continue with Google
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="font-semibold text-primary hover:underline">{children}</Link>;
}
