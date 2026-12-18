import { Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { SkyHero } from "@/components/study-abroad/sky-hero";
import { BookingForm } from "@/components/study-abroad/booking-form";
import { getContactInfo, getStudyAbroadPage, phoneIntl } from "@/lib/content/site-content";
import { getProfileForm } from "@/lib/content/study-abroad-form";
import { visibleGroups } from "@/lib/validation/study-abroad";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: "Study Abroad Counselling | Explotar IELTS Academy, Sreemangal",
  description:
    "Submit your academic profile to Explotar IELTS Academy for a free study abroad assessment and counselling: country, university, scholarship and student visa guidance.",
  path: "/study-abroad",
  keywords: ["study abroad counselling Bangladesh", "study abroad Sylhet", "UK Canada Australia student visa", "IELTS for study abroad", "scholarship guidance"],
});

export default async function StudyAbroadPage() {
  const [page, contact, form] = await Promise.all([getStudyAbroadPage(), getContactInfo(), getProfileForm()]);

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

      {/* Booking */}
      <section id="book" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24">
        <div aria-hidden className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-rose-600/25 blur-3xl" />
        <div aria-hidden className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="container-page relative mx-auto max-w-4xl">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-rose-300">Free · No obligation</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-5xl">{page.bookingTitle}</h2>
            <p className="mx-auto mt-4 max-w-2xl font-bangla text-lg leading-8 text-white/70">{page.bookingText}</p>
            <a href={`tel:${phoneIntl(contact.phone)}`} className="mt-4 inline-flex min-h-tap items-center gap-2 font-semibold text-white/90 hover:text-white">
              <Phone size={18} aria-hidden /> Prefer to call? {contact.phone}
            </a>
          </div>
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[.05] p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
            <BookingForm groups={visibleGroups(form)} />
          </div>
        </div>
      </section>
    </div>
  );
}
