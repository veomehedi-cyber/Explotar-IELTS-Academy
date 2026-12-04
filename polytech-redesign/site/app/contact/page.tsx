import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHead from "@/components/SectionHead";
import { Icon } from "@/components/Icons";
import { SITE } from "@/lib/data/site";

export const metadata: Metadata = { title: "যোগাযোগ" };

const FAQ = [
  ["ভর্তির যোগ্যতা কী?", "এসএসসি বা সমমান পরীক্ষায় উত্তীর্ণ হতে হবে। নির্দিষ্ট জিপিএ ও শর্ত প্রতি বছরের ভর্তি বিজ্ঞপ্তিতে দেওয়া থাকে।"],
  ["মিডটার্ম রেজাল্ট কোথায় দেখব?", "ওয়েবসাইটের 'মিডটার্ম রেজাল্ট' পাতায় বোর্ড রোল নম্বর ও পর্ব দিয়ে ফলাফল দেখা যাবে।"],
  ["হোস্টেলে আসন পাওয়ার নিয়ম কী?", "ভর্তির পর হোস্টেল অফিসে নির্ধারিত ফরমে আবেদন করতে হয়। বরাদ্দের তালিকা নোটিশ বোর্ডে প্রকাশ করা হয়।"],
  ["উপবৃত্তি কারা পায়?", "সরকারি নীতিমালা অনুযায়ী যোগ্য শিক্ষার্থীরা উপবৃত্তি পায়। আবেদনের বিজ্ঞপ্তি নোটিশ বোর্ডে দেওয়া হয়।"],
];

export default function ContactPage() {
  return (
    <>
      <PageHero crumb="CONTACT" title="যোগাযোগ" text="অফিস সময়ে সরাসরি, ফোনে বা ইমেইলে যোগাযোগ করুন।" />
      <section>
        <div className="wrap grid-2">
          <div className="map-frame card marks">
            <iframe title="বগুড়া পলিটেকনিক ইনস্টিটিউটের অবস্থান" src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div>
            <SectionHead index="01" label="ADDRESS" title="ঠিকানা ও যোগাযোগ" />
            <div className="contact-list">
              <div><Icon name="pin" /><span><small>ঠিকানা</small><b>{SITE.address}</b></span></div>
              <div><Icon name="phone" /><span><small>ফোন</small><b>{SITE.phone}</b></span></div>
              <div><Icon name="mail" /><span><small>ইমেইল</small><b>{SITE.email}</b></span></div>
              <div><Icon name="clock" /><span><small>অফিস সময়</small><b>{SITE.officeHours}</b></span></div>
            </div>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <SectionHead index="02" label="FAQ" title="সাধারণ জিজ্ঞাসা" />
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
