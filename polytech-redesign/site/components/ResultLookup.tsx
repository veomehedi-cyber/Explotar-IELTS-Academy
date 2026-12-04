"use client";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { BN_ORD, SEMESTERS } from "@/lib/data/academic";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { bnNum } from "@/lib/bn";
import type { StudentResult } from "@/lib/results";

function grade(p: number) {
  if (p >= 80) return { label: "চমৎকার", cls: "g-a" };
  if (p >= 60) return { label: "ভালো", cls: "g-b" };
  if (p >= 40) return { label: "সন্তোষজনক", cls: "g-c" };
  return { label: "উন্নতি প্রয়োজন", cls: "g-d" };
}

export default function ResultLookup({ initialRoll, initialSemester }: { initialRoll: string; initialSemester: number }) {
  const [roll, setRoll] = useState(initialRoll);
  const [semester, setSemester] = useState(initialSemester || 4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<StudentResult | null>(null);

  async function search(r = roll, s = semester) {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`/api/results?roll=${encodeURIComponent(r)}&semester=${s}`);
      const data = await res.json();
      if (!res.ok) setError(data.error || "ফলাফল পাওয়া যায়নি।");
      else setResult(data.result);
    } catch {
      setError("সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRoll) search(initialRoll, initialSemester || 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tech = result ? TECHNOLOGIES.find((t) => t.slug === result.technology) : null;
  const g = result ? grade(result.percent) : null;

  return (
    <div className="lookup">
      <form className="card marks lookup-form no-print" onSubmit={(e) => { e.preventDefault(); search(); }}>
        <div className="lf-title"><Icon name="search" size="md" /><b>ফলাফল খুঁজুন</b></div>
        <div className="field">
          <label htmlFor="roll">ROLL<b>বোর্ড রোল নম্বর</b></label>
          <input id="roll" className="input" inputMode="numeric" autoComplete="off" value={roll} onChange={(e) => setRoll(e.target.value)} placeholder="যেমন ১০০০০১" required />
        </div>
        <div className="field">
          <label htmlFor="sem">SEMESTER<b>পর্ব</b></label>
          <select id="sem" className="select" value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
            {SEMESTERS.map((s) => <option key={s} value={s}>{BN_ORD[s]} পর্ব</option>)}
          </select>
        </div>
        <button className="btn btn-green" type="submit" disabled={loading}>{loading ? "খোঁজা হচ্ছে…" : "ফলাফল দেখুন"}{!loading && <Icon name="arrow" size="sm" />}</button>
        <p className="hint">রোল নম্বর বাংলা বা ইংরেজি, যেকোনো অঙ্কে লেখা যাবে। ডেমো রোল: ১০০০০১, ১০০০০২, ১০০০০৩ (৪র্থ পর্ব)।</p>
      </form>

      <div className="lookup-out">
        {error ? <div className="alert">{error}</div> : null}
        {!error && !result && !loading ? (
          <div className="empty card">
            <Icon name="result" size="lg" />
            <p>রোল নম্বর ও পর্ব দিয়ে খুঁজলে এখানে বিষয়ভিত্তিক নম্বর দেখা যাবে।</p>
          </div>
        ) : null}
        {result && g ? (
          <article className="marksheet">
            <header className="ms-head">
              <img src="/logo.png" alt="" width={56} height={56} />
              <div>
                <b>বগুড়া পলিটেকনিক ইনস্টিটিউট</b>
                <span>মিডটার্ম পরীক্ষার ফলাফল</span>
              </div>
              <span className="ms-code mono">MT-{result.semester}/{result.roll}</span>
            </header>
            <dl className="ms-info">
              <div><dt>নাম</dt><dd>{result.student_name}</dd></div>
              <div><dt>রোল</dt><dd>{bnNum(result.roll)}</dd></div>
              <div><dt>টেকনোলজি</dt><dd>{tech?.name ?? result.technology}</dd></div>
              <div><dt>পর্ব · সেশন</dt><dd>{BN_ORD[result.semester]} পর্ব · {result.session}</dd></div>
            </dl>
            <table className="table">
              <thead><tr><th>বিষয়</th><th className="num">প্রাপ্ত</th><th className="num">পূর্ণমান</th><th style={{ width: "28%" }}>অনুপাত</th></tr></thead>
              <tbody>
                {result.subjects.map((s) => {
                  const p = Math.round((s.marks / s.full_marks) * 100);
                  return (
                    <tr key={s.subject}>
                      <td>{s.subject}</td>
                      <td className="num"><b>{bnNum(s.marks)}</b></td>
                      <td className="num muted">{bnNum(s.full_marks)}</td>
                      <td><span className="bar"><i style={{ width: `${p}%` }} /></span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <footer className="ms-foot">
              <div><small>মোট</small><b>{bnNum(result.total)} / {bnNum(result.full_total)}</b></div>
              <div><small>শতকরা</small><b>{bnNum(result.percent)}%</b></div>
              <div><small>মন্তব্য</small><b className={g.cls}>{g.label}</b></div>
              <button className="btn btn-line no-print" onClick={() => window.print()} type="button"><Icon name="print" size="sm" />প্রিন্ট</button>
            </footer>
            <p className="ms-note">এটি প্রতিষ্ঠানের অভ্যন্তরীণ মিডটার্ম পরীক্ষার ফলাফল, বোর্ড পরীক্ষার ফলাফল নয়।</p>
          </article>
        ) : null}
      </div>
    </div>
  );
}
