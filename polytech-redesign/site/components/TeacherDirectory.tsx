"use client";
import { useState } from "react";
import { Icon } from "./Icons";
import { TEACHERS } from "@/lib/data/teachers";
import { TECHNOLOGIES } from "@/lib/data/technologies";

const COLORS = ["var(--green)", "var(--maroon)", "var(--gold-d)", "var(--green-d)"];

export default function TeacherDirectory({ tech: t0 }: { tech: string }) {
  const [tech, setTech] = useState(t0);
  const [q, setQ] = useState("");
  const list = TEACHERS.filter((t) => (tech === "all" || t.tech === tech || (tech === "admin" && !t.tech)) && (t.name + t.designation).includes(q.trim()));
  return (
    <>
      <div className="dir-tools">
        <label className="nb-search grow"><Icon name="search" size="sm" /><input className="input" placeholder="নাম বা পদবি লিখে খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select className="select" value={tech} onChange={(e) => setTech(e.target.value)} aria-label="টেকনোলজি">
          <option value="all">সব টেকনোলজি</option>
          <option value="admin">প্রশাসন</option>
          {TECHNOLOGIES.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
        </select>
      </div>
      <div className="grid-4">
        {list.map((t, i) => (
          <div className="card teacher" key={t.id}>
            <div className="avatar" style={{ background: COLORS[i % COLORS.length] }}>{t.name.slice(0, 1)}</div>
            <h4>{t.name}</h4>
            <p>{t.designation}</p>
            <small>{t.tech ? TECHNOLOGIES.find((x) => x.slug === t.tech)?.name : "প্রশাসন"}</small>
            <div className="t-actions">
              <a href={t.phone ? `tel:${t.phone}` : "#"} aria-label="ফোন"><Icon name="phone" size="sm" /></a>
              <a href={t.email ? `mailto:${t.email}` : "#"} aria-label="ইমেইল"><Icon name="mail" size="sm" /></a>
            </div>
          </div>
        ))}
      </div>
      {!list.length ? <p className="muted">কাউকে পাওয়া যায়নি।</p> : null}
    </>
  );
}
