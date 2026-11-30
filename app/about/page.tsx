import Link from "next/link";
import { BookOpen, GraduationCap, MapPin, Target, Users } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";

export const metadata = buildMetadata({
  title: "About Explotar IELTS Academy | IELTS Coaching in Bangladesh",
  description:
    "Learn about Explotar IELTS Academy: our mission, our teaching approach and how we help students in Bangladesh prepare for IELTS with online and offline courses.",
  path: "/about",
  keywords: ["about Explotar IELTS Academy", "IELTS coaching Bangladesh", "IELTS academy Sreemangal"],
});

const offers = [
  {
    Icon: GraduationCap,
    title: "Offline & online courses",
    text: "Structured batches covering Listening, Reading, Writing and Speaking, in class or live online.",
    href: "/courses",
  },
  {
    Icon: Target,
    title: "Mock tests & feedback",
    text: "Timed practice under exam conditions, followed by clear feedback on what to improve.",
    href: "/mock-test",
  },
  {
    Icon: BookOpen,
    title: "Free learning resources",
    text: "Practice guides for every IELTS module that you can use at your own pace.",
    href: "/reading",
  },
  {
    Icon: Users,
    title: "Personal guidance",
    text: "Study plans and one-to-one support so every learner knows the next step to take.",
    href: "/contact",
  },
];

const values = [
  ["Clarity", "Every lesson has a clear purpose, and every learner knows how it connects to their target band."],
  ["Practice", "Skills improve with focused, repeated practice, so we build it into every week."],
  ["Honest feedback", "Specific, actionable feedback on your work, with no empty praise."],
  ["Support", "A friendly environment where asking questions is encouraged."],
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: site.name,
          url: site.url,
          telephone: site.phoneIntl,
          email: site.email,
          address: { "@type": "PostalAddress", streetAddress: site.address, addressCountry: "BD" },
          sameAs: site.socials.map((s) => s.href),
        }}
      />
      <PageHero
        crumb="About"
        eyebrow="About us"
        title="Helping learners reach their IELTS goals with confidence"
        description="Explotar IELTS Academy is an IELTS preparation academy in Bangladesh. We combine structured teaching, regular practice and honest feedback so you can walk into the exam prepared."
      >
        <Link href="/admission" className="rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700">
          Apply for admission
        </Link>
        <Link href="/philosophy" className="rounded-full border border-slate-300 px-7 py-3 font-semibold hover:border-primary hover:text-primary">
          Our philosophy
        </Link>
      </PageHero>

      <section className="container-page grid gap-12 py-10 sm:py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading eyebrow="Our mission" title="Make quality IELTS preparation accessible" />
          <p className="leading-8 text-slate-600">
            For many students, a good IELTS score is the first step towards studying or working abroad. Our mission is
            to give every learner a clear plan, the right practice and the feedback they need to improve, whether they
            join us in class or online.
          </p>
          <p className="mt-4 leading-8 text-slate-600">
            We focus on the skills the exam actually tests: understanding questions, managing time, writing clearly
            and speaking fluently, rather than memorised shortcuts.
          </p>
          <p className="mt-6 flex items-start gap-2 text-slate-700">
            <MapPin className="mt-1 shrink-0 text-primary" size={18} />
            <span>{site.address}</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {values.map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="What we offer" title="Everything you need to prepare" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map(({ Icon, title, text, href }) => (
              <Link
                key={title}
                href={href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
              >
                <span className="inline-flex rounded-xl bg-rose-50 p-3 text-primary">
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 font-bold text-slate-900 group-hover:text-primary">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
