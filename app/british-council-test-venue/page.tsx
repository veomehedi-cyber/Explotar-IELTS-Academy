import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";

export const metadata = buildMetadata({
  title: "British Council IELTS Test Venue Guide | Explotar IELTS Academy",
  description:
    "A practical guide to booking your IELTS test with the British Council in Bangladesh: before you book, what to bring on test day and common questions answered.",
  path: "/british-council-test-venue",
  keywords: [
    "British Council IELTS test venue",
    "IELTS test centre Bangladesh",
    "IELTS test day checklist",
    "how to book IELTS Bangladesh",
  ],
});

const before = [
  "Decide between IELTS Academic (study) and General Training (migration or work).",
  "Choose a test date that leaves enough time for preparation and for results before your deadline.",
  "Check whether paper-based or computer-delivered is offered for your chosen date and venue.",
  "Make sure your passport or national ID is valid. The ID you register with must be the one you bring on test day.",
  "Book directly through the official British Council Bangladesh website.",
];

const testDay = [
  "Original ID document used for registration",
  "Printed or digital confirmation if requested",
  "Arrive early to allow for check-in and security",
  "Leave phones, watches and notes as instructed by the venue",
  "Pencils and an eraser for paper-based Listening and Reading",
];

const faqs = [
  {
    q: "Is Explotar IELTS Academy a British Council test venue?",
    a: "No. Explotar IELTS Academy is an independent preparation academy and is not affiliated with the British Council. Tests are booked and taken through the official test provider.",
  },
  {
    q: "Where do I find the official test venue and dates?",
    a: "Venues, dates and fees change. Please check the official British Council Bangladesh website for the latest information before you book.",
  },
  {
    q: "Are all four modules taken on the same day?",
    a: "Listening, Reading and Writing are normally taken together. The Speaking test may be on the same day or within a few days, depending on the venue. Your booking confirmation will state the schedule.",
  },
  {
    q: "How should I prepare in the last week?",
    a: "Take at least one full timed mock test, review your common mistakes, keep a regular sleep routine and plan your journey to the venue in advance.",
  },
];

export default function BritishCouncilVenuePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <PageHero
        crumb="British Council test venue"
        eyebrow="IELTS test guide"
        title="British Council IELTS test venue: what to know before you book"
        description="A simple checklist for booking your IELTS test in Bangladesh and getting through test day without stress."
      >
        <a
          href="https://www.britishcouncil.org.bd"
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700"
        >
          Official British Council Bangladesh site
        </a>
        <Link href="/mock-test" className="rounded-full border border-slate-300 px-7 py-3 font-semibold hover:border-primary hover:text-primary">
          Take a mock test
        </Link>
      </PageHero>

      <section className="container-page grid gap-6 py-10 sm:py-16 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="font-bangla text-2xl font-bold">Before you book</h2>
          <ul className="mt-5 space-y-3">
            {before.map((x) => (
              <li key={x} className="flex gap-3 leading-7 text-slate-700">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                {x}
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="font-bangla text-2xl font-bold">Test day checklist</h2>
          <ul className="mt-5 space-y-3">
            {testDay.map((x) => (
              <li key={x} className="flex gap-3 leading-7 text-slate-700">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                {x}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-slate-200 bg-white p-5">
                <summary className="cursor-pointer font-semibold text-slate-900">{f.q}</summary>
                <p className="mt-3 leading-7 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Always confirm venues, dates, fees and rules on the official test provider’s website. This page is a
            general guide and is not official British Council information.
          </p>
        </div>
      </section>

      <CtaBanner title="Prepare before you sit the test" text="Join a batch and practise with full-length timed mock tests." />
    </>
  );
}
