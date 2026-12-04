import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { Icon } from "@/components/Icons";

export const metadata: Metadata = { title: "হোস্টেল" };

const HOSTELS = [
  { name: "ছাত্র হোস্টেল", items: ["ডাইনিং ও পাঠকক্ষের ব্যবস্থা", "সার্বক্ষণিক নিরাপত্তা", "খেলাধুলা ও বিনোদনের সুযোগ"], contact: "হোস্টেল সুপার: ০১৭XX-XXXXXX" },
  { name: "ছাত্রী হোস্টেল", items: ["নিরাপদ ও সিসিটিভি নজরদারিতে থাকা আবাসন", "ডাইনিং ও কমন রুম", "নারী তত্ত্বাবধায়কের সার্বক্ষণিক উপস্থিতি"], contact: "হোস্টেল সুপার: ০১৭XX-XXXXXX" },
];

export default function HostelPage() {
  return (
    <>
      <PageHero crumb="RESIDENCE" title="হোস্টেল তথ্য" text="দূরের শিক্ষার্থীদের জন্য ক্যাম্পাসেই ছাত্র ও ছাত্রী হোস্টেলের ব্যবস্থা রয়েছে।" />
      <section>
        <div className="wrap grid-2">
          {HOSTELS.map((h) => (
            <div className="card marks hostel" key={h.name}>
              <h3><Icon name="hostel" />{h.name}</h3>
              <ul className="focus">{h.items.map((i) => <li key={i}><Icon name="check" size="sm" />{i}</li>)}</ul>
              <p className="hostel-contact"><Icon name="phone" size="sm" />{h.contact}</p>
            </div>
          ))}
        </div>
        <div className="wrap" style={{ marginTop: 28 }}>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>আসন পাওয়ার নিয়ম</h3>
            <ol className="howto">
              <li>ভর্তি সম্পন্ন হওয়ার পর হোস্টেল অফিস থেকে নির্ধারিত আবেদন ফরম সংগ্রহ করুন।</li>
              <li>পূরণ করা ফরম প্রয়োজনীয় কাগজপত্রসহ হোস্টেল সুপারের কাছে জমা দিন।</li>
              <li>আসন বরাদ্দের তালিকা নোটিশ বোর্ডে প্রকাশ করা হয়।</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
