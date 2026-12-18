"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { VideoSource } from "@/lib/video";

/**
 * YouTube: shows the thumbnail and loads the player only when tapped (fast pages).
 * MP4: plays in a normal video player. Other links open in a new tab.
 */
export function VideoEmbed({ source, title }: { source: VideoSource; title: string }) {
  const [playing, setPlaying] = useState(false);
  const box = "relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-soft";

  if (source.type === "file") {
    return (
      <div className={box}>
        <video src={source.url} controls preload="metadata" playsInline className="h-full w-full object-contain" aria-label={title} />
      </div>
    );
  }
  if (source.type === "link") {
    return (
      <a href={source.url} target="_blank" rel="noreferrer" className={`${box} flex items-center justify-center text-white`}>
        <span className="inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold"><Play size={20} aria-hidden /> Watch video</span>
      </a>
    );
  }
  if (playing) {
    return (
      <div className={box}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setPlaying(true)} className={`${box} group block`} aria-label={`Play video: ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://i.ytimg.com/vi/${source.id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-lg transition group-hover:scale-110 sm:h-20 sm:w-20">
        <Play size={30} className="ml-1" fill="currentColor" aria-hidden />
      </span>
    </button>
  );
}
