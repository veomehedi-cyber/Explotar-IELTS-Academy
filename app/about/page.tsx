import Link from "next/link";
import { BookOpen, GraduationCap, MapPin, Target, Users } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { getAboutPage, getContactInfo } from "@/lib/content/site-content";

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

export const revalidate = 300;

export default async function AboutPage() {
  const [page, contact] = await Promise.all([getAboutPage(), getContactInfo()]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: site.name,
          url: site.url,
          telephone: site.phoneIntl,
          email: contact.email,
          address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "BD" },
          sameAs: contact.socials.map((s) => s.text),
        }}
      />
      <PageHero
        crumb="About"
        eyebrow="About us"
        title={page.heroTitle}
        description={page.heroText}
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
          <SectionHeading eyebrow="Our mission" title={page.missionTitle} />
          {page.mission.map((p, i) => (
            <p key={i} className={`leading-8 text-slate-600 ${i ? "mt-4" : ""}`}>{p}</p>
          ))}
          <p className="mt-6 flex items-start gap-2 text-slate-700">
            <MapPin className="mt-1 shrink-0 text-primary" size={18} />
            <span>{contact.address}</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {page.values.map(({ title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="What we offer" title={page.offersTitle} />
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
