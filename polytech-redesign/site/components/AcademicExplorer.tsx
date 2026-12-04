"use client";
import { useState } from "react";
import Link from "next/link";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { BN_ORD, INDUSTRIAL_SEMESTER, SEMESTERS, SUBJECTS } from "@/lib/data/academic";
import { bnNum } from "@/lib/bn";

export default function AcademicExplorer({ tech: t0, semester: s0 }: { tech: string; semester: number }) {
  const [tech, setTech] = useState(t0);
  const [sem, setSem] = useState(s0);
  const subjects = SUBJECTS[tech]?.[sem];
  return (
    <>
      <div className="explorer-tools">
        <div className="field">
          <label>TECHNOLOGY<b>টেকনোলজি</b></label>
          <select className="select" value={tech} onChange={(e) => setTech(e.target.value)}>
            {TECHNOLOGIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
          </select>
        </div>
      </div>
      <div className="ruler" style={{ marginBottom: 24 }}>
        {SEMESTERS.map((s) => (
          <button key={s} onClick={() => setSem(s)} className={`ruler-seg${s === INDUSTRIAL_SEMESTER ? " ia" : ""}${s === sem ? " on" : ""}`}>
            <span className="tick" /><b>{BN_ORD[s]}</b>
            <small>{s === INDUSTRIAL_SEMESTER ? "ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট" : `পর্ব · বছর ${bnNum(Math.ceil(s / 2))}`}</small>
          </button>
        ))}
      </div>
      {sem === INDUSTRIAL_SEMESTER ? (
        <div className="card marks"><h3>ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট</h3><p className="muted" style={{ marginTop: 8 }}>শেষ পর্বে শিক্ষার্থীরা নির্ধারিত শিল্পপ্রতিষ্ঠানে হাতে-কলমে কাজ করে বাস্তব অভিজ্ঞতা অর্জন করে। প্রতিষ্ঠান বণ্টনের তালিকা নোটিশ বোর্ডে প্রকাশ করা হয়।</p></div>
      ) : subjects ? (
        <div className="subjects">
          {subjects.map((s, i) => (
            <div key={s.name} className="subject"><span className="mono">{String(i + 1).padStart(2, "0")}</span><b>{s.name}</b><small>{s.kind}</small></div>
          ))}
        </div>
      ) : (
        <div className="alert info">এই টেকনোলজির {BN_ORD[sem]} পর্বের বিষয়ের তালিকা এখনো যুক্ত করা হয়নি। বিটিইবির প্রবিধান থেকে তালিকা যুক্ত করা হবে। <Link href="/notices" style={{ textDecoration: "underline" }}>নোটিশ বোর্ড দেখুন</Link></div>
      )}
    </>
  );
}
