"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/components/auth/shared";
import { btn, field, Notice } from "@/components/admin/ui";

/** Changes the signed-in admin's password and signs out every other device. */
export function ChangePassword({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const password = String(f.get("new-password") || "");
    setDone(false);
    if (password.length < 12) return setError("Use at least 12 characters.");
    if (password !== String(f.get("repeat-password") || "")) return setError("The two passwords are not the same.");
    setBusy(true); setError(null);
    const auth = createClient().auth;
    const { error: err } = await auth.updateUser({ password });
    if (!err) await auth.signOut({ scope: "others" });
    setBusy(false);
    if (err) return setError(friendlyAuthError(err));
    form.reset();
    setDone(true);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-slate-950">Change password</h2>
      <p className="mt-1 text-sm text-slate-600">Use a password you have not used or shared anywhere else. Other devices are signed out.</p>
      <form onSubmit={save} className="mt-4 space-y-4">
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <label className="block text-sm font-semibold">New password
          <input name="new-password" type="password" autoComplete="new-password" className={`${field} mt-1.5`} />
        </label>
        <label className="block text-sm font-semibold">Repeat new password
          <input name="repeat-password" type="password" autoComplete="new-password" className={`${field} mt-1.5`} />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        {done && <Notice>Your password is changed.</Notice>}
        <button disabled={busy} className={btn}>Save new password</button>
      </form>
    </section>
  );
}
