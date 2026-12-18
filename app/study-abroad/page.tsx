import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { SkyHero } from "@/components/study-abroad/sky-hero";
import { BookingForm } from "@/components/study-abroad/booking-form";
import { getStudyAbroadItems, SECTIONS } from "@/lib/content/study-abroad";
import { getContactInfo, getStudyAbroadPage, phoneIntl } from "@/lib/content/site-content";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: "Study Abroad Counselling | Explotar IELTS Academy, Sreemangal",
  description:
    "Study abroad guidance from Explotar IELTS Academy: country and university selection, admission requirements, scholarships and visa processing. Book a free counselling session.",
  path: "/study-abroad",
  keywords: ["study abroad counselling Bangladesh", "study abroad Sylhet", "UK Canada Australia student visa", "IELTS for study abroad", "scholarship guidance"],
});

const JOURNEY = [
  ["Profile", "Your goals, grades and budget"],
  ["Shortlist", "Countries & universities"],
  ["IELTS", "Reach the score you need"],
  ["Apply", "SOP, documents, applications"],
  ["Visa", "Funds, forms & interview"],
  ["Fly", "Pre-departure briefing"],
];

export default async function StudyAbroadPage() {
  const [page, items, contact] = await Promise.all([getStudyAbroadPage(), getStudyAbroadItems(), getContactInfo()]);
  const sections = SECTIONS.map((s) => ({ ...s, items: items.filter((i) => i.section === s.key) })).filter((s) => s.items.length);

  return (
    <div className="bg-slate-950 text-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Study Abroad Counselling",
          serviceType: "Education consultancy",
          provider: { "@type": "EducationalOrganization", name: site.name, url: site.url },
          areaServed: "Bangladesh",
          url: `${site.url}/study-abroad`,
        }}
      />
      <SkyHero title={page.heroTitle} text={page.heroText} />

      {/* Journey */}
      <section className="container-page relative py-14 sm:py-20" aria-labelledby="journey">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-rose-300">Your journey</p>
        <h2 id="journey" className="mt-2 font-bangla text-3xl font-bold sm:text-4xl">From Sreemangal to your dream campus</h2>
        <ol className="relative mt-10 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <span aria-hidden className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-white/15 lg:block" />
          {JOURNEY.map(([title, text], i) => (
            <li key={title} className="relative rounded-2xl border border-white/10 bg-white/[.04] p-5 backdrop-blur transition hover:-translate-y-1 hover:border-rose-300/40">
              <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-sm font-bold shadow-lg shadow-rose-900/40">
                {i === JOURNEY.length - 1 ? "✈" : i + 1}
              </span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-white/60">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Section chips */}
      {sections.length > 0 && (
        <nav aria-label="Guide sections" id="guide" className="sticky top-16 z-30 scroll-mt-20 border-y border-white/10 bg-slate-950/85 backdrop-blur lg:top-[76px]">
          <div className="container-page flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
            {sections.map((s) => (
              <a key={s.key} href={`#${s.key}`} className="inline-flex min-h-tap shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold text-white/80 hover:border-rose-300 hover:text-white">
                <span aria-hidden>{s.icon}</span> {s.title}
              </a>
            ))}
            <a href="#book" className="inline-flex min-h-tap shrink-0 items-center rounded-full bg-primary px-4 text-sm font-semibold">Book a session</a>
          </div>
        </nav>
      )}

      {sections.map((s, si) => (
        <section key={s.key} id={s.key} className={`scroll-mt-36 py-14 sm:py-20 ${si % 2 ? "bg-white/[.025]" : ""}`}>
          <div className="container-page">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-bangla text-sm font-semibold text-rose-300">{s.bn}</p>
                <h2 className="mt-1 text-3xl font-bold sm:text-4xl"><span aria-hidden className="mr-2">{s.icon}</span>{s.title}</h2>
              </div>
            </div>
            <div className={`mt-8 grid gap-5 ${s.key === "country" ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
              {s.items.map((item) => (
                <article key={item.id} className="group overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[.07] to-white/[.02] shadow-xl shadow-black/20 transition hover:border-rose-300/40">
                  {item.imageUrl && (
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image src={item.imageUrl} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                      <span className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-bold">{item.title}</h3>
                    {item.summary && <p className="mt-2 leading-7 text-white/70">{item.summary}</p>}
                    {item.content && (
                      <details className="mt-4">
                        <summary className="inline-flex min-h-tap cursor-pointer items-center text-sm font-semibold text-rose-300 hover:text-rose-200">Read more</summary>
                        <div className="rich-content rich-dark mt-3 text-[15px] leading-7 text-white/80" dangerouslySetInnerHTML={{ __html: item.content }} />
                      </details>
                    )}
                    {item.linkUrl && (
                      <a href={item.linkUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-tap items-center gap-1 text-sm font-semibold text-white/80 hover:text-white">
                        Official information <ArrowUpRight size={15} aria-hidden />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Booking */}
      <section id="book" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24">
        <div aria-hidden className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-rose-600/25 blur-3xl" />
        <div aria-hidden className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="container-page relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.2em] text-rose-300">Free counselling</p>
            <h2 className="mt-2 font-bangla text-3xl font-bold sm:text-5xl">{page.bookingTitle}</h2>
            <p className="mt-4 max-w-md leading-8 text-white/70">{page.bookingText}</p>
            <a href={`tel:${phoneIntl(contact.phone)}`} className="mt-6 inline-flex min-h-tap items-center gap-2 font-semibold text-white/90 hover:text-white">
              <Phone size={18} aria-hidden /> Prefer to call? {contact.phone}
            </a>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[.06] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
            <BookingForm />
          </div>
        </div>
      </section>
    </div>
  );
}
