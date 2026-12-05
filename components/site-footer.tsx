import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { footerGroups } from "@/data/navigation";
import { branches, site } from "@/lib/site";
import { BrandLogo } from "@/components/brand-logo";

const socials: [string, string][] = [
  ["Facebook", "https://www.facebook.com/Explotar23"],
  ["Instagram", "https://www.instagram.com/explotar23/"],
  ["YouTube", "https://www.youtube.com/@explotarieltsacademy"],
  ["Threads", "https://www.threads.com/@explotar23"],
  ["TikTok", "https://www.tiktok.com/@explotar23"],
  ["Telegram", "https://t.me/explotar023"],
  ["WhatsApp", "https://whatsapp.com/channel/0029VbBwCUAHVvTc452fww0B"],
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-slate-950 text-slate-300 sm:mt-20">
      <div className="container-page grid gap-8 py-12 lg:grid-cols-[1.1fr_3fr] lg:gap-10 lg:py-14">
        <div>
          <Link href="/" className="inline-block" title="Explotar IELTS Academy – Home">
            <BrandLogo variant="light" sizes="200px" className="h-16 w-auto" />
          </Link>
          <p className="mt-4 font-bangla text-base leading-7">IELTS প্রস্তুতিতে আপনার বিশ্বস্ত learning partner.</p>
          <div className="mt-4 flex flex-col items-start">
            <a href={`tel:${site.phoneIntl}`} className="inline-flex min-h-tap items-center gap-2 hover:text-white">
              <Phone size={16} aria-hidden /> {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="inline-flex min-h-tap items-center gap-2 hover:text-white">
              <Mail size={16} aria-hidden /> {site.email}
            </a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-tap items-center gap-2 text-emerald-300 hover:text-emerald-200">
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </a>
            <a href={branches[0].mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-start gap-2 py-1 leading-6 hover:text-white">
              <MapPin size={16} aria-hidden className="mt-1 shrink-0" /> {site.address}
            </a>
          </div>
        </div>

        {/* Phones: collapsible groups with large tap targets. */}
        <div className="divide-y divide-white/10 border-y border-white/10 lg:hidden">
          {footerGroups.map((group) => (
            <details key={group.title} className="group">
              <summary className="min-h-[52px] font-semibold text-white">{group.title}</summary>
              <ul className="grid grid-cols-2 gap-x-4 pb-3">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link className="flex min-h-tap items-center text-[15px] hover:text-white" href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>

        {/* Desktop: all groups side by side. */}
        <div className="hidden gap-8 lg:grid lg:grid-cols-5">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 text-base font-semibold text-white">{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link className="inline-flex min-h-[36px] items-center text-sm hover:text-white" href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-sm lg:flex-row lg:items-center lg:justify-between">
          <span>© {new Date().getFullYear()} Explotar IELTS Academy. All rights reserved.</span>
          <ul className="flex flex-wrap gap-2" aria-label="Social media">
            {socials.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-tap items-center rounded-full border border-white/15 px-4 hover:border-white/40 hover:text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Developer credit */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="container-page flex flex-col items-center justify-center gap-3 pb-20 pt-6 sm:flex-row sm:gap-4 lg:pb-6">
          <span className="text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Designed &amp; developed by</span>
          <a href="https://aviobd.shop" target="_blank" rel="noopener" aria-label="AVIO — visit aviobd.shop" className="avio-credit group">
            <span aria-hidden className="avio-credit-glow" />
            <span className="relative flex items-center gap-2.5 rounded-full bg-[#0b1020] px-4 py-2">
              <Image src="/brand/avio-mark.png" alt="" width={26} height={25} className="h-6 w-auto transition-transform duration-300 group-hover:scale-110" />
              <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-sky-300 bg-clip-text text-base font-extrabold tracking-[.18em] text-transparent">AVIO</span>
              <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200">aviobd.shop</span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
