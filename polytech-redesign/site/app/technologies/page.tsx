import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { Icon } from "@/components/Icons";
import { TECHNOLOGIES } from "@/lib/data/technologies";

export const metadata: Metadata = { title: "টেকনোলজিসমূহ" };

export default function TechnologiesPage() {
  return (
    <>
      <PageHero crumb="TECHNOLOGIES" title="টেকনোলজিসমূহ" text="বাংলাদেশ কারিগরি শিক্ষা বোর্ডের অধীন চার বছর মেয়াদি ডিপ্লোমা কোর্স। প্রতিটি টেকনোলজির পাঠ্যক্রম, ল্যাব ও ক্যারিয়ারের তথ্য দেখুন।" />
      <section>
        <div className="wrap grid-3">
          {TECHNOLOGIES.map((t, i) => (
            <Link href={`/technologies/${t.slug}`} key={t.slug} className="card marks card-link tech-card">
              <div className="tc-top"><span className="tc-icon"><Icon name={t.icon} /></span><span className="code">{String(i + 1).padStart(2, "0")} / {t.code}</span></div>
              <h3>{t.name}</h3>
              <p>{t.about}</p>
              <span className="more">বিস্তারিত <Icon name="arrow" size="sm" /></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
