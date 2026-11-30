import type { MetadataRoute } from "next";

// Lets students "Add to Home screen": the site then opens full-screen like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Explotar IELTS Academy",
    short_name: "Explotar IELTS",
    description: "IELTS courses, mock tests and free practice resources.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#DC143C",
    lang: "en",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "My dashboard", url: "/dashboard", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Mock tests", url: "/mock-test", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Free counseling", url: "/#free-counseling", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
