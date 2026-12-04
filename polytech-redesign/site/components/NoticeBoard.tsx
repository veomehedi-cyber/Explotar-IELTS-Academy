"use client";
import { useState } from "react";
import { Icon } from "./Icons";
import { NOTICES, NOTICE_CATEGORIES } from "@/lib/data/notices";
import { bnDay, bnMonth, bnDate } from "@/lib/bn";

export default function NoticeBoard() {
  const [cat, setCat] = useState<string>("সব");
  const [q, setQ] = useState("");
  const list = NOTICES.filter((n) => (cat === "সব" || n.category === cat) && n.title.includes(q.trim()));
  return (
    <div className="card marks">
      <div className="nb-tools">
        <div className="tabs">
          {["সব", ...NOTICE_CATEGORIES].map((c) => (
            <button key={c} className={`tab${c === cat ? " on" : ""}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <label className="nb-search"><Icon name="search" size="sm" /><input className="input" placeholder="নোটিশ খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {list.length ? list.map((n) => (
        <div className="notice" key={n.id}>
          <div className="date"><b>{bnDay(n.date)}</b><small>{bnMonth(n.date)}</small></div>
          <div>
            <h4>{n.title} {n.isNew ? <span className="badge badge-new">নতুন</span> : null}</h4>
            <div className="meta"><span className="badge badge-cat">{n.category}</span>{n.office} · {bnDate(n.date)}</div>
          </div>
          <a className="dl" href="#"><Icon name="download" size="sm" />PDF</a>
        </div>
      )) : <p className="muted" style={{ padding: "20px 0" }}>এই বিভাগে কোনো নোটিশ নেই।</p>}
    </div>
  );
}
