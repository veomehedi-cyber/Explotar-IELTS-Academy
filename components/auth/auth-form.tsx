"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100 disabled:opacity-60";

export function AuthForm({ next, initialError }: { next: string; initialError?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "ok"; text: string } | null>(
    initialError ? { type: "error", text: initialError } : null
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const fullName = String(data.get("full_name") || "").trim();

    if (!/^\S+@\S+\.\S+$/.test(email)) return setMessage({ type: "error", text: "Enter a valid email address." });
    if (password.length < 8) return setMessage({ type: "error", text: "Password must be at least 8 characters." });
    if (mode === "signup" && fullName.length < 2) return setMessage({ type: "error", text: "Please enter your name." });

    setPending(true);
    setMessage(null);
    const supabase = createClient();
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(next);
        router.refresh();
      } else {
        const { data: res, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        if (res.session) {
          router.push(next);
          router.refresh();
        } else {
          setMessage({ type: "ok", text: "Account created. Check your email and click the confirmation link, then sign in." });
          setMode("signin");
        }
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setMessage({ type: "error", text: text === "Invalid login credentials" ? "Wrong email or password." : text });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
      <div className="grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold" role="tablist">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setMessage(null);
            }}
            className={`rounded-full px-4 py-2 transition ${mode === m ? "bg-white text-primary shadow-sm" : "text-slate-600"}`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      {mode === "signup" && (
        <div>
          <label htmlFor="full_name" className="mb-2 block text-sm font-semibold">Full name</label>
          <input id="full_name" name="full_name" autoComplete="name" disabled={pending} className={input} />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" disabled={pending} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          disabled={pending}
          className={input}
        />
      </div>
      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-3 text-sm font-medium ${message.type === "error" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}
        >
          {message.text}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
      >
        {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
        {mode === "signin" ? "Sign in" : "Create account"}
      </button>
    </form>
  );
}
