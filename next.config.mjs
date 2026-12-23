/** @type {import('next').NextConfig} */
// The one Supabase project this website uses (images, audio, login and data).
const SUPABASE = "hznqyyfxjqvfrtvsorop.supabase.co";

// What a page may load. Inline scripts stay allowed because Next.js puts its page data in them.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob: https:",
  `connect-src 'self' blob: https://${SUPABASE} wss://${SUPABASE}`,
  "worker-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://maps.google.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)" },
];

const nextConfig = {
  poweredByHeader: false,
  // pdf.js (admin PDF import) optionally loads "canvas" in Node; the browser build never needs it.
  webpack(config) {
    config.resolve.alias = { ...(config.resolve.alias ?? {}), canvas: false };
    return config;
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Keep visited pages for a moment so going back and forth stays instant (the default before Next 15).
  experimental: { staleTimes: { dynamic: 30 } },
  // Old placeholder addresses now point at the real pages.
  async redirects() {
    return [
      { source: "/free-resources", destination: "/speaking", permanent: true },
      ...["reading", "listening", "writing", "speaking", "others"].map((s) => ({ source: `/free-resources/${s}`, destination: `/${s}`, permanent: true })),
      { source: "/courses/online", destination: "/courses", permanent: true },
      // Older online courses that were removed: send visitors (and Google) to the current ones.
      { source: "/online-private-batch", destination: "/online/comprehensive-ielts", permanent: true },
      { source: "/online-spoken", destination: "/online/spoken-english", permanent: true },
      { source: "/online-grammar", destination: "/online/spoken-english", permanent: true },
      { source: "/online-pte", destination: "/courses", permanent: true },
    ];
  },
  images: {
    // Phones get small AVIF/WebP versions instead of the original files.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1600],
    imageSizes: [48, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: SUPABASE, pathname: "/storage/v1/object/public/**" },
    ],
  },
};
export default nextConfig;
