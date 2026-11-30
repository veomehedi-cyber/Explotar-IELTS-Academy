"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Native swipe carousel: CSS scroll-snap does the swiping (smooth, no JS animation),
 * this component only keeps the dots and arrows in sync. On `desktopGridFrom` and up
 * the items are shown as a normal grid instead.
 */
export function SwipeCarousel({
  children,
  label,
  itemClassName = "w-[85%] sm:w-[60%]",
  gridClassName = "md:grid md:grid-cols-3 md:gap-5",
  showDesktopControls = false,
  dark = false,
}: {
  children: React.ReactNode;
  label: string;
  itemClassName?: string;
  /** Classes that turn the row into a grid on bigger screens ("" = stay a carousel). */
  gridClassName?: string;
  showDesktopControls?: boolean;
  dark?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0.6) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: el, threshold: [0.6] }
    );
    el.querySelectorAll<HTMLElement>("[data-index]").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [items.length]);

  const go = useCallback((i: number) => {
    const el = row.current;
    const target = el?.querySelector<HTMLElement>(`[data-index="${Math.max(0, Math.min(items.length - 1, i))}"]`);
    if (el && target) el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: "smooth" });
  }, [items.length]);

  const controlsHidden = showDesktopControls ? "" : gridClassName ? "md:hidden" : "";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={row} className={`snap-row -mx-4 scroll-px-4 px-4 pb-2 ${gridClassName} md:mx-0 md:overflow-visible md:px-0`}>
        {items.map((child, i) => (
          <div key={i} data-index={i} className={`${itemClassName} ${gridClassName ? "md:w-auto" : ""}`} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
            {child}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className={`mt-4 flex items-center justify-center gap-1 ${controlsHidden}`}>
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30 ${dark ? "text-white" : "text-slate-700"}`}>
            <ChevronLeft size={22} aria-hidden />
          </button>
          {items.map((_, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={active === i ? "true" : undefined}
              className="inline-flex h-11 w-6 items-center justify-center">
              <span className={`block h-2.5 rounded-full transition-all ${active === i ? "w-6 bg-primary" : `w-2.5 ${dark ? "bg-white/40" : "bg-slate-300"}`}`} />
            </button>
          ))}
          <button type="button" onClick={() => go(active + 1)} disabled={active === items.length - 1} aria-label="Next"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30 ${dark ? "text-white" : "text-slate-700"}`}>
            <ChevronRight size={22} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
