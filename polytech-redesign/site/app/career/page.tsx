import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SectionHead from "@/components/SectionHead";
import { Icon } from "@/components/Icons";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { HIGHER_STUDY, JOB_SOURCES } from "@/lib/data/career";

export const metadata: Metadata = { title: "ক্যারিয়ার গাইডলাইন" };

export default function CareerPage() {
  return (
    <>
      <PageHero crumb="CAREER & PLACEMENT" title="ক্যারিয়ার গাইডলাইন ও জব প্লেসমেন্ট" text="ডিপ্লোমা শেষে প্রতিটি টেকনোলজির শিক্ষার্থীর জন্য সরকারি, বেসরকারি ও স্বনির্ভর ক্যারিয়ারের পথ এবং চাকরির সার্কুলার পাওয়ার উৎস।" />
      <section className="band-dark">
        <div className="wrap">
          <SectionHead index="01" label="BY TECHNOLOGY" title="টেকনোলজি অনুযায়ী চাকরির সুযোগ" />
          <div className="grid-3">
            {TECHNOLOGIES.map((t) => (
              <div className="career-card" key={t.slug}>
                <h3><Icon name={t.icon} size="md" />{t.name}</h3>
                <ul>{t.careers.map((c) => <li key={c.title}>{c.title}<small>{c.sector}</small></li>)}</ul>
                <Link href={`/technologies/${t.slug}`} className="rb-link" style={{ marginTop: 10 }}>বিস্তারিত <Icon name="arrow" size="sm" /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <SectionHead index="02" label="JOB CIRCULARS" title="চাকরির সার্কুলার কোথায় পাবেন" aside="নিয়মিত এই উৎসগুলো দেখুন। সরকারি চাকরির আবেদন সাধারণত টেলিটকের মাধ্যমে হয়।" />
          <div className="grid-3">
            {JOB_SOURCES.map((j) => (
              <a key={j.name} href={j.url} target={j.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card marks card-link job-src">
                <span className="mono">{j.tag}</span>
                <h3>{j.name}</h3>
                <p>{j.note}</p>
                <small className="mono">{j.host}</small>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <SectionHead index="03" label="HIGHER STUDY" title="উচ্চশিক্ষার পথ" />
          <div className="grid-2">
            {HIGHER_STUDY.map((h) => (
              <div key={h.name} className="card marks hs">
                <Icon name="admission" size="lg" />
                <div><h3>{h.name}</h3><p className="muted">{h.note}</p>
                  {h.url ? <a className="rb-link" style={{ color: "var(--green)" }} href={h.url} target="_blank" rel="noopener noreferrer">ওয়েবসাইট <Icon name="arrow" size="sm" /></a> : null}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
