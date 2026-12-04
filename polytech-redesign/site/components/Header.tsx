"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { NAV, SITE } from "@/lib/data/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>{SITE.authority}</span>
          <div className="contacts">
            <span><Icon name="phone" size="sm" />{SITE.phone}</span>
            <span><Icon name="mail" size="sm" />{SITE.email}</span>
          </div>
        </div>
      </div>
      <header className="header">
        <div className="wrap">
          <Link href="/" className="brand" aria-label="প্রথম পাতা">
            <img src="/logo.png" alt="বগুড়া পলিটেকনিক ইনস্টিটিউটের লোগো" width={58} height={58} />
            <div><b>{SITE.nameBn}</b><small>{SITE.nameEn}</small></div>
          </Link>
          <nav className={`nav${open ? " open" : ""}`} aria-label="প্রধান মেনু">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={active(n.href) ? "active" : ""}>{n.label}</Link>
            ))}
            <Link href="/results" className="result-link">মিডটার্ম রেজাল্ট</Link>
          </nav>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="মেনু">
            <Icon name={open ? "close" : "menu"} size="md" />
          </button>
        </div>
      </header>
    </>
  );
}
