import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { teacher } from "@/data/teacher";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";

export const metadata = buildMetadata({
  title: "Best IELTS Teacher in Bangladesh | Explotar IELTS Academy",
  description:
    "Meet the IELTS instructor at Explotar IELTS Academy. Learn the teaching approach, specialities and how to join an online or offline IELTS course in Bangladesh.",
  path: "/best-ielts-teacher-in-bangladesh",
  keywords: ["best IELTS teacher in Bangladesh", "IELTS instructor Bangladesh", "IELTS trainer", "IELTS course Bangladesh"],
});

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function TeacherPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: teacher.name,
          jobTitle: teacher.role,
          description: teacher.summary,
          worksFor: { "@type": "EducationalOrganization", name: site.name, url: site.url },
        }}
      />
      <PageHero
        crumb="IELTS teacher"
        eyebrow="Meet your instructor"
        title="IELTS teacher profile: guidance that gets results"
        description="Learn how our instructor teaches, what they specialise in and how you can join a class."
      />

      <section className="container-page grid gap-8 py-10 sm:py-16 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
            <div className="relative flex aspect-square items-center justify-center bg-gradient-to-br from-rose-100 via-rose-50 to-white">
              {teacher.photo ? (
                <Image src={teacher.photo} alt={teacher.name} fill sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />
              ) : (
                <span className="font-bangla text-7xl font-bold text-primary">{initials(teacher.name)}</span>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-slate-900">{teacher.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{teacher.role}</p>
              {teacher.stats.length > 0 && (
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  {teacher.stats.map((s) => (
                    <div key={s.label} className="rounded-xl bg-rose-50 p-3 text-center">
                      <dd className="text-xl font-bold text-primary">{s.value}</dd>
                      <dt className="text-xs text-slate-600">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              <a
                href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello, I want to join an IELTS class.")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 block rounded-full bg-primary px-5 py-3 text-center font-semibold text-white hover:bg-rose-700"
              >
                Message on WhatsApp
              </a>
              <Link href="/admission" className="mt-3 block rounded-full border border-slate-300 px-5 py-3 text-center font-semibold hover:border-primary hover:text-primary">
                Apply for admission
              </Link>
            </div>
          </div>
        </aside>

        <div className="space-y-14">
          <section>
            <SectionHeading eyebrow="About" title={`About ${teacher.name}`} />
            <p className="text-lg leading-8 text-slate-700">{teacher.summary}</p>
            {teacher.bio.map((p) => (
              <p key={p} className="mt-4 leading-8 text-slate-600">
                {p}
              </p>
            ))}
          </section>

          <section>
            <SectionHeading eyebrow="Specialities" title="Where the support is strongest" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {teacher.specialties.map((s) => (
                <li key={s} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <Check size={18} className="mt-0.5 shrink-0 text-primary" />
                  <span className="text-slate-700">{s}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionHeading eyebrow="Method" title="The teaching approach" />
            <ol className="grid gap-4 sm:grid-cols-2">
              {teacher.approach.map(([title, text], i) => (
                <li key={title} className="rounded-2xl bg-slate-950 p-5 text-white">
                  <span className="text-sm font-semibold text-rose-300">0{i + 1}</span>
                  <h3 className="mt-1 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <SectionHeading eyebrow="FAQ" title="Questions students ask" />
            <div className="space-y-3">
              {teacher.faqs.map((f) => (
                <details key={f.q} className="rounded-xl border border-slate-200 bg-white p-5">
                  <summary className="cursor-pointer font-semibold">{f.q}</summary>
                  <p className="mt-3 leading-7 text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
