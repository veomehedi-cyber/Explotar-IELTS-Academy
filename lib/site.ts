// Single source of truth for contact details, socials and the site URL.
// Edit values here and every page (contact, footer-style blocks, SEO) updates.

export const site = {
  name: "Explotar IELTS Academy",
  tagline: "IELTS preparation, courses, mock tests and free learning resources",
  // Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://yourdomain.com) once you add a custom domain.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ieltsexp.vercel.app",
  phone: "01782-064876",
  phoneIntl: "+8801782064876",
  whatsapp: "8801782064876",
  email: "explotar1@gmail.com",
  address: "Elias Complex (3rd Floor), Guha Road, Sreemangal, Bangladesh",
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

// TODO: confirm the Sylhet and Dhaka street addresses and replace the null values.
export const branches: Branch[] = [
  {
    id: "sreemangal",
    name: "Sreemangal",
    label: "Head office",
    address: "Elias Complex (3rd Floor), Guha Road, Sreemangal",
    phone: site.phone,
    hours: "Sat – Thu · 9:00 AM – 8:00 PM",
    mapQuery: "Elias Complex, Guha Road, Sreemangal, Moulvibazar, Bangladesh",
  },
  {
    id: "sylhet",
    name: "Sylhet",
    label: "Branch",
    address: null,
    phone: site.phone,
    hours: "Contact us for class timings",
    mapQuery: "Sylhet, Bangladesh",
  },
  {
    id: "dhaka",
    name: "Dhaka",
    label: "Branch",
    address: null,
    phone: site.phone,
    hours: "Contact us for class timings",
    mapQuery: "Dhaka, Bangladesh",
  },
];
