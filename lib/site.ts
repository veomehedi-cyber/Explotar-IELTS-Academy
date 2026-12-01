// Single source of truth for contact details, socials and the site URL.
// Edit values here and every page (contact, footer-style blocks, SEO) updates.

export const site = {
  name: "Explotar IELTS Academy",
  tagline: "IELTS preparation, courses, mock tests and free learning resources",
  // Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://yourdomain.com) once you add a custom domain.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://explotarielts.com",
  phone: "01782-064876",
  phoneIntl: "+8801782064876",
  whatsapp: "8801782064876",
  email: "explotar1@gmail.com",
  address: "Ilias Complex (3rd Floor), Guha Road, Sreemangal, Moulvibazar, Sylhet, Bangladesh",
  addressBn: "ইলিয়াস কমপ্লেক্স (৩য় তলা), গুহ রোড, শ্রীমঙ্গল, মৌলভীবাজার, সিলেট",
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/Explotar23" },
    { label: "Instagram", href: "https://www.instagram.com/explotar23/" },
    { label: "YouTube", href: "https://www.youtube.com/@explotarieltsacademy" },
    { label: "Threads", href: "https://www.threads.com/@explotar23" },
    { label: "TikTok", href: "https://www.tiktok.com/@explotar23" },
    { label: "Telegram", href: "https://t.me/explotar023" },
    { label: "WhatsApp Channel", href: "https://whatsapp.com/channel/0029VbBwCUAHVvTc452fww0B" },
  ],
};

export type Branch = {
  id: string;
  name: string;
  label: string;
  // Shown on the card. Use null when the street address is not public yet.
  address: string | null;
  phone: string;
  hours: string;
  // Used for the Google Maps embed and the "Get directions" link.
  mapQuery: string;
};

// The academy has a single campus; both online and offline classes are run from here.
export const branches: Branch[] = [
  {
    id: "sreemangal",
    name: "Sreemangal",
    label: "Our campus",
    address: "Ilias Complex (3rd Floor), Guha Road, Sreemangal, Moulvibazar, Sylhet, Bangladesh",
    phone: site.phone,
    hours: "Sat – Thu · 9:00 AM – 8:00 PM",
    mapQuery: "Ilias Complex, Guha Road, Sreemangal, Moulvibazar, Bangladesh",
  },
];
