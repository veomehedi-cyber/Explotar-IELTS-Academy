// Turns a video link into something the site can play.
export type VideoSource =
  | { type: "youtube"; id: string }
  | { type: "file"; url: string }
  | { type: "link"; url: string };

export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) return m[1];
    }
  } catch {
    /* not a URL */
  }
  return null;
}

export function videoSource(url: string | null | undefined): VideoSource | null {
  if (!url || !/^https:\/\//i.test(url)) return null;
  const id = youtubeId(url);
  if (id && /^[\w-]{6,20}$/.test(id)) return { type: "youtube", id };
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return { type: "file", url };
  return { type: "link", url };
}

const BN = "০১২৩৪৫৬৭৮৯";
export const bnDigits = (s: string) => s.replace(/\d/g, (d) => BN[Number(d)]);
