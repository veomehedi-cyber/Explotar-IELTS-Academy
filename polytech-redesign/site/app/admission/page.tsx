import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SectionHead from "@/components/SectionHead";
import { Icon } from "@/components/Icons";
import { bnNum } from "@/lib/bn";

export const metadata: Metadata = { title: "ভর্তি তথ্য" };

const STEPS = [
  ["যোগ্যতা যাচাই", "এসএসসি বা সমমান পরীক্ষায় উত্তীর্ণ শিক্ষার্থীরা আবেদন করতে পারে। নির্দিষ্ট জিপিএ ও শর্ত প্রতি বছরের ভর্তি বিজ্ঞপ্তিতে দেওয়া থাকে।"],
  ["অনলাইনে আবেদন", "বাংলাদেশ কারিগরি শিক্ষা বোর্ডের ভর্তি পোর্টালে আবেদন করতে হয় এবং পছন্দের প্রতিষ্ঠান ও টেকনোলজি বাছাই করতে হয়।"],
  ["মেধাতালিকা", "আবেদনের ভিত্তিতে মেধাতালিকা প্রকাশ করা হয়। তালিকায় টেকনোলজি ও শিফট নির্ধারিত থাকে।"],
  ["ভর্তি সম্পন্ন", "নির্ধারিত সময়ে প্রয়োজনীয় কাগজপত্র জমা দিয়ে ও ফি পরিশোধ করে ভর্তি নিশ্চিত করতে হয়।"],
];
const DOCS = ["এসএসসি বা সমমান পরীক্ষার নম্বরপত্র ও প্রশংসাপত্র", "সদ্য তোলা পাসপোর্ট সাইজের ছবি", "জন্ম নিবন্ধন সনদের কপি", "অনলাইন আবেদনের কপি"];

export default function AdmissionPage() {
  return (
    <>
      <PageHero crumb="ADMISSION" title="ভর্তি সংক্রান্ত তথ্য" text="ভর্তির যোগ্যতা, আবেদনের ধাপ ও প্রয়োজনীয় কাগজপত্র। প্রতি বছরের নির্দিষ্ট তারিখ ও শর্ত নোটিশ বোর্ডে প্রকাশ করা হয়।" />
      <section>
        <div className="wrap">
          <SectionHead index="01" label="PROCESS" title="ভর্তির ধাপ" />
          <ol className="steps" style={{ marginTop: 0 }}>
            {STEPS.map(([t, d], i) => <li key={t}><b>{bnNum(i + 1)}</b><h4>{t}</h4><p>{d}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="band">
        <div className="wrap grid-2">
          <div className="card marks">
            <h3 style={{ marginBottom: 12 }}>প্রয়োজনীয় কাগজপত্র</h3>
            <ul className="focus">{DOCS.map((d) => <li key={d}><Icon name="check" size="sm" />{d}</li>)}</ul>
            <p className="muted" style={{ marginTop: 12, fontSize: 15 }}>চূড়ান্ত তালিকা ভর্তি বিজ্ঞপ্তি অনুযায়ী।</p>
          </div>
          <div className="result-box">
            <div className="rb-head"><span className="mono">ADMISSION · BTEB</span><Icon name="admission" size="lg" /></div>
            <h3>অনলাইন আবেদন</h3>
            <p>আবেদন, মেধাতালিকা ও ভর্তির সর্বশেষ বিজ্ঞপ্তি কারিগরি শিক্ষা বোর্ডের ওয়েবসাইটে পাওয়া যাবে।</p>
            <a className="btn btn-gold" href="https://www.bteb.gov.bd" target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-start" }}>বিটিইবি ওয়েবসাইট <Icon name="arrow" size="sm" /></a>
            <Link href="/notices" className="rb-link"><Icon name="notice" size="md" />ভর্তি সংক্রান্ত নোটিশ</Link>
          </div>
        </div>
      </section>
    </>
  );
}
