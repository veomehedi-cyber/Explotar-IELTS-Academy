// Video and screenshot testimonials (Facebook reels, review screenshots), loaded from Supabase.
import { load } from "./db";

export type Testimonial = {
  id: string;
  kind: "video" | "image";
  name: string | null;
  caption: string | null;
  /** Video file, screenshot, or (when the video only exists on Facebook) a Facebook link. */
  mediaUrl: string;
  posterUrl: string | null;
  facebookUrl: string | null;
  /** True when the video can be played on the site (a real video file, not a Facebook link). */
  playable: boolean;
};

type Row = {
  id: string; kind: "video" | "image"; student_name: string | null; caption: string | null;
  media_url: string; poster_url: string | null; facebook_url: string | null;
};

const isVideoFile = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

export async function getTestimonials(opts: { featuredOnly?: boolean; kind?: "video" | "image" } = {}): Promise<Testimonial[]> {
  const rows = await load<Row[]>(
    "testimonials",
    (db) => {
      let q = db
        .from("testimonials")
        .select("id, kind, student_name, caption, media_url, poster_url, facebook_url")
        .eq("status", "published")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (opts.featuredOnly) q = q.eq("is_featured", true);
      if (opts.kind) q = q.eq("kind", opts.kind);
      return q;
    },
    []
  );
  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    name: r.student_name,
    caption: r.caption,
    mediaUrl: r.media_url,
    posterUrl: r.poster_url,
    facebookUrl: r.facebook_url,
    playable: r.kind === "video" && isVideoFile(r.media_url),
  }));
}
