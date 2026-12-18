import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ArrowRight, Facebook, Instagram, Mail, Phone, Send, Youtube } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getContactInfo, phoneIntl } from "@/lib/content/site-content";

export const metadata = buildMetadata({
  title: "Explotar IELTS Academy Links | Social Media, WhatsApp & Courses",
  description:
    "All Explotar IELTS Academy links in one place: Facebook, Instagram, YouTube, Telegram, WhatsApp, courses and admission.",
  path: "/social-links",
  keywords: ["Explotar IELTS Academy social media", "Explotar Facebook", "Explotar YouTube", "IELTS links"],
});

type LinkItem = { label: string; sub: string; href: string; external?: boolean; Icon?: typeof Facebook };

const primary: LinkItem[] = [
  { label: "Apply for admission", sub: "Join the next IELTS batch", href: "/admission" },
  { label: "Browse courses", sub: "Online and offline batches", href: "/courses" },
  { label: "Free IELTS resources", sub: "Reading, Listening, Writing, Speaking", href: "/reading" },
  { label: "Success stories", sub: "Student band scores", href: "/success-stories" },
];

const iconFor: Record<string, typeof Facebook> = {
  Facebook,
  Instagram,
  YouTube: Youtube,
  Telegram: Send,
};

export const revalidate = 300;

function Row({ item }: { item: LinkItem }) {
  const className =
    "group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20";
  const inner = (
    <>
      <span className="flex min-w-0 items-center gap-4">
        {item.Icon && (
          <span className="shrink-0 rounded-xl bg-white/15 p-2.5">
            <item.Icon size={20} />
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-semibold">{item.label}</span>
          <span className="block truncate text-sm text-white/80">{item.sub}</span>
        </span>
      </span>
      <ArrowRight size={18} className="shrink-0 transition group-hover:translate-x-1" />
    </>
  );
  return item.external ? (
    <a href={item.href} target="_blank" rel="noreferrer" className={className}>
      {inner}
    </a>
  ) : (
    <Link href={item.href} className={className}>
      {inner}
    </Link>
  );
}

export default async function SocialLinksPage() {
  const contact = await getContactInfo();
  const socials: LinkItem[] = contact.socials.map((s) => ({
    label: s.title,
    sub: s.text.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    href: s.text,
    external: true,
    Icon: iconFor[s.title],
  }));
  return (
    <section className="bg-gradient-to-b from-rose-700 via-primary to-slate-950 py-14 text-white sm:py-20">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="text-center">
          <div className="mx-auto inline-block rounded-3xl bg-white px-5 py-4 shadow-soft">
            <BrandLogo priority sizes="220px" className="h-16 w-auto sm:h-20" />
          </div>
          <h1 className="mt-6 font-bangla text-2xl font-bold">{site.name}</h1>
          <p className="mt-2 text-white/80">IELTS প্রস্তুতিতে আপনার বিশ্বস্ত learning partner</p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <a
            href={`tel:${phoneIntl(contact.phone)}`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-primary hover:bg-rose-50"
          >
            <Phone size={16} /> Call
          </a>
          <a
            href={`mailto:${contact.email}`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-primary hover:bg-rose-50"
          >
            <Mail size={16} /> Email
          </a>
        </div>

        <ul className="mt-8 space-y-3">
          {primary.map((item) => (
            <li key={item.href}>
              <Row item={item} />
            </li>
          ))}
        </ul>

        <h2 className="mb-3 mt-10 text-center text-sm font-bold uppercase tracking-[.18em] text-white/70">Follow us</h2>
        <ul className="space-y-3">
          {socials.map((item) => (
            <li key={item.href}>
              <Row item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
