import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/auth", "/login", "/register", "/forgot-password", "/reset-password", "/dashboard"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
