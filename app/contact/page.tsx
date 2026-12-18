import { Mail, MapPin, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { branches, site } from "@/lib/site";
import { getContactInfo, phoneIntl } from "@/lib/content/site-content";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { ContactForm } from "@/components/contact/contact-form";
import { BranchMap } from "@/components/contact/branch-map";

export const metadata = buildMetadata({
  title: "Contact Explotar IELTS Academy | Call, WhatsApp, Email & Location",
  description:
    "Contact Explotar IELTS Academy for IELTS course admission and guidance. Send a message, call us, or find our Sreemangal campus on the map.",
  path: "/contact",
  keywords: ["contact Explotar IELTS Academy", "IELTS academy address", "IELTS admission contact"],
});

export const revalidate = 300;

export default async function ContactPage() {
  const c = await getContactInfo();
  const contact = { ...site, phone: c.phone, phoneIntl: phoneIntl(c.phone), email: c.email, address: c.address, whatsapp: c.whatsapp };
  const branch = { ...branches[0], address: c.address, phone: c.phone, hours: c.hours, mapUrl: c.mapUrl };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contact ${site.name}`,
          url: `${site.url}/contact`,
          mainEntity: {
            "@type": "EducationalOrganization",
            name: site.name,
            telephone: contact.phoneIntl,
            email: contact.email,
            address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "BD" },
          },
        }}
      />
      <PageHero
        crumb="Contact"
        eyebrow="Get in touch"
        title="We would love to hear from you"
        description="Questions about courses, batches or mock tests? Send us a message and we will reply as soon as possible."
      />

      <section className="container-page grid gap-10 py-10 sm:py-16 lg:grid-cols-[1fr_380px]">
        <ContactForm />
        <aside className="space-y-4">
          {[
            { Icon: Phone, label: "Call us", value: contact.phone, href: `tel:${contact.phoneIntl}` },
            { Icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
            { Icon: MapPin, label: "Our campus (online & offline)", value: contact.address, href: branch.mapUrl },
          ].map(({ Icon, label, value, href }) => {
            const body = (
              <>
                <span className="rounded-xl bg-rose-50 p-3 text-primary">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block text-sm text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900">{value}</span>
                </span>
              </>
            );
            return href ? (
              <a key={label} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-primary">
                {body}
              </a>
            ) : (
              <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                {body}
              </div>
            );
          })}
          <a
            href={`https://wa.me/${contact.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl bg-emerald-700 p-5 text-center font-semibold text-white hover:bg-emerald-800"
          >
            Chat on WhatsApp
          </a>
        </aside>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="Our location" title="Find us" description="All our online and offline classes are run from our campus in Sreemangal." />
          <BranchMap branch={branch} />
        </div>
      </section>
    </>
  );
}
