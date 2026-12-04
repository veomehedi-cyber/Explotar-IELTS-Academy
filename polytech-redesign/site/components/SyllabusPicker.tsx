"use client";
import { useState } from "react";
import { Icon } from "./Icons";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { BN_ORD, MIDTERM_SYLLABUS, SEMESTERS } from "@/lib/data/academic";

export default function SyllabusPicker({ tech: t0 }: { tech: string }) {
  const [tech, setTech] = useState(t0);
  const [sem, setSem] = useState(4);
  const files = MIDTERM_SYLLABUS[tech]?.[sem];
  return (
    <div className="grid-2">
      <div className="card marks">
        <div className="admin-fields">
          <div className="field"><label>TECHNOLOGY<b>টেকনোলজি</b></label>
            <select className="select" value={tech} onChange={(e) => setTech(e.target.value)}>{TECHNOLOGIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></div>
          <div className="field"><label>SEMESTER<b>পর্ব</b></label>
            <select className="select" value={sem} onChange={(e) => setSem(Number(e.target.value))}>{SEMESTERS.slice(0, 7).map((s) => <option key={s} value={s}>{BN_ORD[s]} পর্ব</option>)}</select></div>
        </div>
        <div style={{ marginTop: 18 }}>
          {files?.length ? files.map((f) => (
            <div className="file-row" key={f.subject}>
              <span className="pdf">PDF</span><b>{f.subject}</b>
              <a className="dl" href={f.file}><Icon name="download" size="sm" />ডাউনলোড</a>
            </div>
          )) : <div className="alert info">এই পর্বের মিডটার্ম সিলেবাস এখনো প্রকাশ হয়নি। প্রকাশ হলে নোটিশ বোর্ডেও জানানো হবে।</div>}
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>অন্যান্য রিসোর্স</h3>
        <ul className="res-list">
          <li><a href="https://www.bteb.gov.bd" target="_blank" rel="noopener noreferrer"><Icon name="syllabus" size="md" />বিটিইবির পূর্ণাঙ্গ সিলেবাস ও প্রবিধান</a></li>
          <li><a href="#"><Icon name="clock" size="md" />ক্লাস রুটিন</a></li>
          <li><a href="#"><Icon name="notice" size="md" />একাডেমিক ক্যালেন্ডার</a></li>
          <li><a href="#"><Icon name="download" size="md" />বিভিন্ন আবেদন ফরম</a></li>
        </ul>
      </div>
    </div>
  );
}
