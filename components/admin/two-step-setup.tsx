"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { verifyTwoStepCode } from "@/lib/auth/two-step";
import { btn, btnGhost, field, Notice } from "@/components/admin/ui";

/** Two-step login with an authenticator app: scan the QR code, then confirm with the first code. */
export function TwoStepSetup({ factorId }: { factorId: string | null }) {
  const router = useRouter();
  const [setup, setSetup] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function begin() {
    setBusy(true); setError(null); setDone(null);
    const mfa = createClient().auth.mfa;
    // An earlier attempt that was never confirmed would block a new one.
    const { data: list } = await mfa.listFactors();
    for (const f of list?.all ?? []) if (f.status !== "verified") await mfa.unenroll({ factorId: f.id });
    const { data, error: e } = await mfa.enroll({ factorType: "totp", friendlyName: "Authenticator app", issuer: "Explotar IELTS Academy" });
    setBusy(false);
    if (e || !data) return setError(e?.message ?? "Could not start. Please try again.");
    setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!setup || busy) return;
    const value = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(value)) return setError("Enter the 6-digit code from the app.");
    setBusy(true); setError(null);
    const problem = await verifyTwoStepCode(createClient(), setup.id, value);
    setBusy(false);
    if (problem) return setError(problem);
    setSetup(null); setCode(""); setDone("Two-step login is on. From now on you need your password and a code from the app.");
    router.refresh();
  }

  async function turnOff() {
    if (!factorId || busy || !window.confirm("Turn off two-step login? Your account will be protected by the password only.")) return;
    setBusy(true); setError(null);
    const auth = createClient().auth;
    const { error: err } = await auth.mfa.unenroll({ factorId });
    if (!err) await auth.refreshSession();
    setBusy(false);
    if (err) return setError(err.message);
    setDone("Two-step login is off.");
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-950">
        Two-step login
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${factorId ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{factorId ? "On" : "Off"}</span>
      </h2>
      <p className="mt-1 text-sm text-slate-600">After the password, you also enter a code from an app on your phone. Someone who learns your password still cannot get in.</p>
      <div className="mt-4 space-y-4">
        {done && <Notice>{done}</Notice>}
        {error && !setup && <Notice tone="error">{error}</Notice>}
        {factorId ? (
          <button type="button" onClick={turnOff} disabled={busy} className={btnGhost}>Turn off</button>
        ) : setup ? (
          <form onSubmit={confirm} className="space-y-4">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
              <li>Install <b>Google Authenticator</b> on your phone.</li>
              <li>In the app, tap <b>+</b> and scan this QR code.</li>
              <li>Enter the 6-digit code the app shows.</li>
            </ol>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr} alt="QR code for the authenticator app" width={200} height={200} className="rounded-xl border border-slate-200 bg-white p-2" />
            <p className="text-sm text-slate-600">Cannot scan? Type this key into the app: <code className="break-all rounded bg-slate-100 px-1.5 py-0.5 font-semibold">{setup.secret}</code></p>
            <label className="block text-sm font-semibold"><span className="block">6-digit code</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={7} className={`${field} mt-1.5 max-w-[12rem]`} />
            </label>
            {error && <Notice tone="error">{error}</Notice>}
            <button disabled={busy} className={btn}>Turn on two-step login</button>
          </form>
        ) : (
          <button type="button" onClick={begin} disabled={busy} className={btn}>Set up two-step login</button>
        )}
      </div>
    </section>
  );
}
