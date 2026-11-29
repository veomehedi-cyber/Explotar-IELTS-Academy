"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Story } from "@/data/success-stories";

type Band = { id: string; label: string; test: (score: number) => boolean };

const bands: Band[] = [
  { id: "all", label: "All scores", test: () => true },
  { id: "8", label: "Band 8.0+", test: (s) => s >= 8 },
  { id: "7", label: "Band 7.0 – 7.5", test: (s) => s >= 7 && s < 8 },
  { id: "6", label: "Band 6.0 – 6.5", test: (s) => s >= 6 && s < 7 },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function Visual({ story, large = false }: { story: Story; large?: boolean }) {
  if (story.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={story.image}
        alt={`${story.name} – IELTS band ${story.score.toFixed(1)}`}
        loading="lazy"
        className={large ? "max-h-[70vh] w-full object-contain" : "h-full w-full object-cover"}
      />
    );
  }
  return (
    <div
      className={`flex w-full items-center justify-center bg-gradient-to-br from-rose-100 via-rose-50 to-white font-bold text-primary ${
        large ? "h-72 text-7xl" : "h-full text-5xl"
      }`}
      aria-hidden
    >
      {initials(story.name)}
    </div>
  );
}

export function SuccessGrid({ stories }: { stories: Story[] }) {
  const [bandId, setBandId] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const visible = useMemo(() => {
    const band = bands.find((b) => b.id === bandId) ?? bands[0];
    return stories.filter((s) => band.test(s.score));
  }, [stories, bandId]);

  const counts = useMemo(
    () => Object.fromEntries(bands.map((b) => [b.id, stories.filter((s) => b.test(s.score)).length])),
    [stories]
  );

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpen((i) => (i === null || visible.length === 0 ? i : (i + dir + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close, step]);

  const current = open !== null ? visible[open] : undefined;

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by band score">
        {bands.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={bandId === b.id}
            onClick={() => {
              setBandId(b.id);
              setOpen(null);
            }}
            className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
              bandId === b.id
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary"
            }`}
          >
            {b.label} <span className="ml-1 opacity-70">({counts[b.id]})</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-12 text-center text-slate-500">
          No results in this band yet.
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((story, i) => (
            <li key={story.id}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group block w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
                aria-label={`Open ${story.name}, band ${story.score.toFixed(1)}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <div className="h-full w-full transition duration-500 group-hover:scale-105">
                    <Visual story={story} />
                  </div>
                  <span className="absolute right-3 top-3 rounded-full bg-primary px-3.5 py-1.5 text-sm font-bold text-white shadow">
                    {story.score.toFixed(1)}
                  </span>
                  {story.sample && (
                    <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
                      Example
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-900">{story.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{story.detail}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${current.name}, IELTS band ${current.score.toFixed(1)}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4"
          onClick={close}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
            >
              <X size={20} />
            </button>
            <div className="bg-slate-100">
              <Visual story={current} large />
            </div>
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{current.name}</h3>
                <p className="text-sm text-slate-600">{current.detail}</p>
              </div>
              <span className="rounded-full bg-primary px-4 py-2 text-lg font-bold text-white">
                {current.score.toFixed(1)}
              </span>
            </div>
            {visible.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous"
                  className="absolute left-3 top-1/3 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next"
                  className="absolute right-3 top-1/3 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
