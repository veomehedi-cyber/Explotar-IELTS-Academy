import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import SectionHead from "@/components/SectionHead";
import { Icon } from "@/components/Icons";
import { TECHNOLOGIES, techBySlug } from "@/lib/data/technologies";

export function generateStaticParams() {
  return TECHNOLOGIES.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return { title: techBySlug(params.slug)?.name ?? "টেকনোলজি" };
}

export default function TechPage({ params }: { params: { slug: string } }) {
  const t = techBySlug(params.slug);
  if (!t) notFound();
  return (
    <>
      <PageHero crumb={`TECHNOLOGIES / ${t.code}`} title={t.name} text={t.about} />
      <section>
        <div className="wrap grid-2">
          <div className="card marks">
            <SectionHead index="01" label="FOCUS AREAS" title="যা শেখানো হয়" />
            <ul className="focus">{t.focus.map((f) => <li key={f}><Icon name="check" size="sm" />{f}</li>)}</ul>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
              <Link href={`/academic?tech=${t.slug}`} className="btn btn-line">পর্বভিত্তিক বিষয়</Link>
              <Link href={`/syllabus?tech=${t.slug}`} className="btn btn-line">মিডটার্ম সিলেবাস</Link>
              <Link href={`/teachers?tech=${t.slug}`} className="btn btn-line">শিক্ষকমণ্ডলী</Link>
            </div>
          </div>
          <div className="tech-side">
            <span className="tc-icon big"><Icon name={t.icon} size="lg" /></span>
            <h3>ডিপ্লোমা শেষে</h3>
            <ul>{t.careers.map((c) => <li key={c.title}>{c.title}<small>{c.sector}</small></li>)}</ul>
            <h4>যেখানে কাজের সুযোগ</h4>
            <p>{t.employers.join(" · ")}</p>
          </div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div className="wrap other-tech">
          {TECHNOLOGIES.filter((x) => x.slug !== t.slug).map((x) => (
            <Link key={x.slug} href={`/technologies/${x.slug}`}><Icon name={x.icon} size="md" />{x.name}</Link>
          ))}
        </div>
      </section>
    </>
  );
}
