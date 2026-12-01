"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { Testimonial } from "@/lib/content/testimonials";
import { BLUR_PLACEHOLDER } from "@/lib/image";

const EVENT = "explotar:video-play";

/**
 * A review video. Only the poster loads with the page; the video file is downloaded when the
 * visitor taps play (good for slow mobile data). Starting one video pauses any other.
 * Videos that only exist on Facebook open there instead.
 */
export function VideoCard({ t }: { t: Testimonial }) {
  const id = useId();
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) video.current?.pause();
    };
    window.addEventListener(EVENT, onOther);
    return () => window.removeEventListener(EVENT, onOther);
  }, [id]);

  const label = t.name ? `Video review from ${t.name}` : "Student video review";

  const poster = (
    <>
      {t.posterUrl ? (
        <Image src={t.posterUrl} alt={label} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 72vw" placeholder="blur" blurDataURL={BLUR_PLACEHOLDER} className="object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950" />
      )}
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
      <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg transition group-hover:scale-105">
        {t.playable ? <Play size={28} className="ml-1 fill-current" aria-hidden /> : <ExternalLink size={24} aria-hidden />}
      </span>
      {!t.playable && (
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-900">
          Watch on Facebook
        </span>
      )}
    </>
  );

  return (
    <figure className="h-full overflow-hidden rounded-2xl bg-white shadow-soft">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-slate-950">
        {playing ? (
          <video
            ref={video}
            src={t.mediaUrl}
            poster={t.posterUrl ?? undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onPlay={() => window.dispatchEvent(new CustomEvent(EVENT, { detail: id }))}
            className="absolute inset-0 h-full w-full bg-black object-contain"
            aria-label={label}
          />
        ) : t.playable ? (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play: ${label}`} className="group absolute inset-0 block">
            {poster}
          </button>
        ) : (
          <a href={t.facebookUrl ?? t.mediaUrl} target="_blank" rel="noreferrer" aria-label={`${label} (opens Facebook)`} className="group absolute inset-0 block">
            {poster}
          </a>
        )}
      </div>
      {(t.name || t.caption) && (
        <figcaption className="p-4">
          {t.name && <p className="font-semibold text-slate-900">{t.name}</p>}
          {t.caption && <p className="mt-1 line-clamp-3 text-sm leading-6 text-slate-600">{t.caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
