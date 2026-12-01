import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Navigation, Phone } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { JsonLd } from "@/components/json-ld";
import { courseHref, getCourses } from "@/lib/content/courses";
import { breadcrumbSchema, buildMetadata, faqSchema, organizationSchema } from "@/lib/seo";
import { branches, site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "IELTS Coaching in Sreemangal & Moulvibazar | Explotar IELTS Academy",
  absoluteTitle: true,
  description:
    "Looking for IELTS coaching in Sreemangal, Moulvibazar or Sylhet? Explotar IELTS Academy at Ilias Complex, Guho Road offers classroom and online IELTS courses, free mock tests and expert teachers.",
  path: "/ielts-coaching-sreemangal",
  keywords: [
    "IELTS coaching in Sreemangal", "IELTS Sreemangal", "IELTS coaching Moulvibazar", "IELTS center Moulvibazar",
    "IELTS coaching Sylhet", "best IELTS coaching near me", "শ্রীমঙ্গলে IELTS কোচিং", "মৌলভীবাজার IELTS",
  ],
});

const WHY = [
  ["অভিজ্ঞ প্রশিক্ষক", "Band 7+ লক্ষ্যে প্রতিটি মডিউলের জন্য আলাদা গাইডলাইন ও ফিডব্যাক।"],
  ["ছোট ব্যাচ", "প্রতিটি শিক্ষার্থীর প্রতি ব্যক্তিগত মনোযোগ।"],
  ["ফ্রি মক টেস্ট", "আসল পরীক্ষার মতো টাইমড মক টেস্ট ও সাথে সাথে স্কোর।"],
  ["অনলাইন ও অফলাইন", "শ্রীমঙ্গল ক্যাম্পাসে ক্লাস, অথবা দেশের যেকোনো জায়গা থেকে লাইভ অনলাইন।"],
];

const FAQS = [
  {
    question: "শ্রীমঙ্গলে IELTS কোচিং কোথায় করা যায়?",
    answer: "Explotar IELTS Academy, Ilias Complex (3rd Floor), Guho Road, Sreemangal, Moulvibazar. এখানে IELTS ও Spoken English-এর ক্লাসরুম কোর্স চলে, অনলাইন কোর্সও আছে।",
  },
  {
    question: "Is there IELTS coaching near Moulvibazar and Sylhet?",
    answer: "Yes. Explotar IELTS Academy's campus is in Sreemangal (Moulvibazar, Sylhet division). Students from Moulvibazar, Habiganj and Sylhet join our classroom batches or our live online courses.",
  },
  {
    question: "IELTS কোর্সের মেয়াদ কতদিন?",
    answer: "Comprehensive কোর্স ৪ মাস (৪৮ ক্লাস), Standard ২.৫ মাস (৩০ ক্লাস), Crash কোর্স ৭ সপ্তাহ (২৮ ক্লাস), আর Professional কোর্স ৪ মাস। আপনার লক্ষ্য ও সময় অনুযায়ী কোর্স বেছে নিন।",
  },
  {
    question: "Can I take a free IELTS mock test?",
    answer: "Yes. Create a free account and take timed IELTS mock tests online with instant scoring at explotarielts.com/mock-test.",
  },
  {
    question: "ভর্তি হতে কী করতে হবে?",
    answer: "ওয়েবসাইটের Admission পেজে ফর্ম পূরণ করুন অথবা 01782-064876 নম্বরে কল বা WhatsApp করুন। আমাদের কাউন্সেলর আপনার জন্য সঠিক কোর্স ও ব্যাচ ঠিক করে দেবেন।",
  },
];

export default async function SreemangalPage() {
  const courses = await getCourses();
  const branch = branches[0];
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <JsonLd data={faqSchema(FAQS)} />
      <JsonLd data={breadcrumbSchema([["Home", "/"], ["IELTS Coaching in Sreemangal", "/ielts-coaching-sreemangal"]])} />

      <PageHero
        eyebrow="Sreemangal · Moulvibazar · Sylhet"
        title="IELTS Coaching in Sreemangal & Moulvibazar"
        crumb="IELTS Coaching in Sreemangal"
        description="Classroom and online IELTS preparation at Explotar IELTS Academy, Guho Road, Sreemangal."
      />

      <section className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <div lang="bn" className="space-y-4 font-bangla text-lg leading-8 text-slate-700">
            <h2 className="text-2xl font-bold text-slate-950">শ্রীমঙ্গলে বিশ্বস্ত IELTS প্রস্তুতি</h2>
            <p>
              বিদেশে উচ্চশিক্ষা, চাকরি বা মাইগ্রেশনের জন্য IELTS-এ ভালো স্কোর দরকার। Explotar IELTS Academy শ্রীমঙ্গল, মৌলভীবাজার ও সিলেট অঞ্চলের
              শিক্ষার্থীদের জন্য Reading, Listening, Writing ও Speaking — চারটি মডিউলেই পরিকল্পিত প্রস্তুতির সুযোগ দেয়।
            </p>
            <p>
              আমাদের ক্লাসরুম কোর্সগুলো চলে গুহ রোডের ইলিয়াস কমপ্লেক্সে। যারা দূরে থাকেন, তাদের জন্য একই মানের লাইভ অনলাইন কোর্সও আছে।
              নিয়মিত মক টেস্ট আর ব্যক্তিগত ফিডব্যাকের মাধ্যমে আমরা আপনার কাঙ্ক্ষিত ব্যান্ড স্কোরে পৌঁছাতে সাহায্য করি।
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {WHY.map(([t, d]) => (
              <li key={t} lang="bn" className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 font-bangla">
                <CheckCircle2 className="mt-1 shrink-0 text-emerald-600" size={20} aria-hidden />
                <span><b className="block text-slate-900">{t}</b><span className="text-slate-600">{d}</span></span>
              </li>
            ))}
          </ul>

          <div>
            <h2 className="mb-4 text-2xl font-bold text-slate-950">IELTS courses in Sreemangal and online</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link href={courseHref(c)} className="flex h-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-primary">
                    <span>
                      <span className="block font-semibold text-slate-900">{c.title}</span>
                      <span className="text-sm text-slate-500">{c.category === "online" ? "Online" : "Classroom · Sreemangal"}{c.duration ? ` · ${c.duration}` : ""}</span>
                    </span>
                    <ArrowRight size={18} className="shrink-0 text-primary" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-2xl font-bold text-slate-950">প্রায়ই জিজ্ঞাসিত প্রশ্ন (FAQ)</h2>
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {FAQS.map((f) => (
                <details key={f.question} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold text-slate-900 marker:hidden">{f.question}</summary>
                  <p className="mt-2 leading-7 text-slate-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-bold text-slate-950">Visit our campus</h2>
            <p className="mt-3 flex gap-2 text-slate-700"><MapPin size={18} className="mt-1 shrink-0 text-primary" aria-hidden /> {site.address}</p>
            <p className="mt-2 flex gap-2 text-slate-700"><Phone size={18} className="mt-1 shrink-0 text-primary" aria-hidden /> <a href={`tel:${site.phoneIntl}`} className="hover:text-primary">{site.phone}</a></p>
            <p className="mt-2 text-sm text-slate-500">{branch.hours}</p>
            <div className="mt-5 grid gap-2">
              <a href={branch.mapUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-300 font-semibold hover:border-primary hover:text-primary">
                <Navigation size={16} aria-hidden /> Open in Google Maps
              </a>
              <Link href="/admission" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-white hover:bg-rose-700">
                Apply for admission <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href="/mock-test" className="inline-flex min-h-12 items-center justify-center rounded-full bg-slate-900 font-semibold text-white hover:bg-slate-700">
                Take a free mock test
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
