/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Old placeholder addresses now point at the real pages.
  async redirects() {
    return [
      { source: "/free-resources", destination: "/speaking", permanent: true },
      ...["reading", "listening", "writing", "speaking", "others"].map((s) => ({ source: `/free-resources/${s}`, destination: `/${s}`, permanent: true })),
      { source: "/courses/online", destination: "/courses", permanent: true },
    ];
  },
  images: {
    // Phones get small AVIF/WebP versions instead of the original files.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1600],
    imageSizes: [48, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};
export default nextConfig;
