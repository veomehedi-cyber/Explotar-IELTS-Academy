"use client";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { BN_ORD, SEMESTERS } from "@/lib/data/academic";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { bnNum } from "@/lib/bn";

type Batch = { technology: string; semester: number; session: string; students: number };
const SAMPLE = `roll,name,ডাটা স্ট্রাকচার,ডিজিটাল ইলেকট্রনিক্স,ওয়েব ডিজাইন
100004,শিক্ষার্থীর নাম,24,27,22
100005,আরেকজন শিক্ষার্থী,18,-,25`;

export default function AdminPanel({ loggedIn: initial }: { loggedIn: boolean }) {
  const [loggedIn, setLoggedIn] = useState(initial);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err" | "info"; text: string; list?: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [form, setForm] = useState({ technology: "computer", semester: 4, session: "২০২৪-২৫", fullMarks: "30", csv: SAMPLE });

  async function load() {
    const res = await fetch("/api/admin/results");
    if (res.status === 401) { setLoggedIn(false); return; }
    const d = await res.json();
    setMode(d.mode); setBatches(d.batches ?? []);
  }
  useEffect(() => { if (loggedIn) load(); }, [loggedIn]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    const d = await res.json();
    setBusy(false);
    if (res.ok) { setLoggedIn(true); setPassword(""); } else setMsg({ kind: "err", text: d.error });
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setLoggedIn(false);
  }

  async function submit(dryRun: boolean) {
    setBusy(true); setMsg(null);
    const res = await fetch("/api/admin/results", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...form, dryRun }) });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) { setMsg({ kind: "err", text: d.error, list: d.problems }); return; }
    const s = d.preview ?? d.saved;
    const text = `${bnNum(s.students)} জন শিক্ষার্থী, ${bnNum(s.subjects.length)}টি বিষয়, মোট ${bnNum(s.entries)}টি নম্বর।`;
    if (dryRun) setMsg({ kind: "info", text: "যাচাই সম্পন্ন, কোনো ভুল নেই: " + text });
    else { setMsg({ kind: "ok", text: "ফলাফল প্রকাশিত হয়েছে: " + text }); load(); }
  }

  async function readFile(f: File | undefined) {
    if (!f) return;
    setForm({ ...form, csv: await f.text() });
  }

  if (!loggedIn) {
    return (
      <form className="card marks admin-login" onSubmit={login}>
        <Icon name="lock" size="lg" />
        <h3>অ্যাডমিন লগইন</h3>
        <p className="muted">মিডটার্ম রেজাল্ট প্রকাশের জন্য পাসওয়ার্ড দিন।</p>
        <div className="field">
          <label htmlFor="pw">PASSWORD<b>পাসওয়ার্ড</b></label>
          <input id="pw" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {msg ? <div className="alert">{msg.text}</div> : null}
        <button className="btn btn-green" disabled={busy}>{busy ? "যাচাই হচ্ছে…" : "লগইন"}</button>
      </form>
    );
  }

  return (
    <div className="admin">
      <div className="admin-bar">
        <span className="mono">{mode === "database" ? "STORAGE · DATABASE" : "STORAGE · DEMO (MEMORY)"}</span>
        <button className="btn btn-line" onClick={logout}>লগআউট</button>
      </div>
      {mode === "demo" ? <div className="alert info">ডেমো মোড: ডাটাবেস যুক্ত করা হয়নি, তাই আপলোড করা ফলাফল সার্ভার রিস্টার্ট হলে মুছে যাবে। স্থায়ীভাবে রাখতে Supabase যুক্ত করুন।</div> : null}

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="card marks">
          <h3 style={{ marginBottom: 16 }}>মিডটার্ম রেজাল্ট আপলোড</h3>
          <div className="admin-fields">
            <div className="field">
              <label>TECHNOLOGY<b>টেকনোলজি</b></label>
              <select className="select" value={form.technology} onChange={(e) => setForm({ ...form, technology: e.target.value })}>
                {TECHNOLOGIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>SEMESTER<b>পর্ব</b></label>
              <select className="select" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}>
                {SEMESTERS.map((s) => <option key={s} value={s}>{BN_ORD[s]} পর্ব</option>)}
              </select>
            </div>
            <div className="field">
              <label>SESSION<b>সেশন</b></label>
              <input className="input" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} />
            </div>
            <div className="field">
              <label>FULL MARKS<b>প্রতি বিষয়ের পূর্ণমান</b></label>
              <input className="input" inputMode="numeric" value={form.fullMarks} onChange={(e) => setForm({ ...form, fullMarks: e.target.value })} />
            </div>
          </div>
          <div className="field" style={{ marginTop: 14 }}>
            <label>CSV<b>নম্বরের তালিকা</b></label>
            <textarea className="textarea" value={form.csv} onChange={(e) => setForm({ ...form, csv: e.target.value })} spellCheck={false} />
          </div>
          <label className="file-pick"><Icon name="download" size="sm" />CSV ফাইল বেছে নিন<input type="file" accept=".csv,text/csv" onChange={(e) => readFile(e.target.files?.[0])} /></label>
          {msg ? (
            <div className={`alert ${msg.kind === "ok" ? "ok" : msg.kind === "info" ? "info" : ""}`} style={{ marginTop: 14 }}>
              {msg.text}
              {msg.list?.length ? <ul style={{ margin: "8px 0 0 18px" }}>{msg.list.map((p) => <li key={p}>{p}</li>)}</ul> : null}
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <button className="btn btn-line" disabled={busy} onClick={() => submit(true)}>যাচাই করুন</button>
            <button className="btn btn-green" disabled={busy} onClick={() => submit(false)}>প্রকাশ করুন</button>
          </div>
        </div>

        <div>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>CSV যেভাবে সাজাবেন</h3>
            <ol className="howto">
              <li>প্রথম সারিতে <code>roll</code>, <code>name</code>, তারপর প্রতিটি বিষয়ের নাম।</li>
              <li>পরের সারিগুলোতে প্রতিজন শিক্ষার্থীর রোল, নাম ও বিষয়ভিত্তিক নম্বর।</li>
              <li>অনুপস্থিত হলে ঘরটি ফাঁকা রাখুন বা <code>-</code> দিন।</li>
              <li>Excel থেকে “CSV UTF-8” হিসেবে সেভ করুন, তাহলে বাংলা নাম ঠিক থাকবে।</li>
              <li>একই রোল, পর্ব, সেশন ও বিষয়ের নম্বর আবার আপলোড করলে আগেরটি হালনাগাদ হবে।</li>
            </ol>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <h3 style={{ marginBottom: 10 }}>প্রকাশিত ফলাফল</h3>
            {batches.length ? (
              <table className="table">
                <thead><tr><th>টেকনোলজি</th><th>পর্ব</th><th>সেশন</th><th className="num">শিক্ষার্থী</th></tr></thead>
                <tbody>{batches.map((b) => (
                  <tr key={`${b.technology}${b.semester}${b.session}`}>
                    <td>{TECHNOLOGIES.find((t) => t.slug === b.technology)?.name ?? b.technology}</td>
                    <td>{BN_ORD[b.semester]}</td><td>{b.session}</td><td className="num">{bnNum(b.students)}</td>
                  </tr>
                ))}</tbody>
              </table>
            ) : <p className="muted">এখনো কোনো ফলাফল প্রকাশ হয়নি।</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
