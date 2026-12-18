"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Shuffle, Volume2 } from "lucide-react";
import type { VocabWord } from "@/data/vocabulary";

const STORAGE_KEY = "explotar-vocab-known";

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const faceStyle: React.CSSProperties = {
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

function SpeakButton({ label, onClick }: { label: string; onClick: (e: React.MouseEvent) => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-primary transition hover:bg-primary hover:text-white"
    >
      <Volume2 size={22} />
    </button>
  );
}

export function Flashcards({ words: vocabulary }: { words: VocabWord[] }) {
  const allIds = useMemo(() => vocabulary.map((w) => w.id), [vocabulary]);
  const wordById = useMemo(() => new Map<string, VocabWord>(vocabulary.map((w) => [w.id, w])), [vocabulary]);
  const [queue, setQueue] = useState<string[]>(allIds);
  const [known, setKnown] = useState<string[]>([]);
  const [review, setReview] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);

  // Restore progress. localStorage can be blocked or empty, so everything is guarded.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const ids = parsed.filter((x): x is string => typeof x === "string" && wordById.has(x));
          setKnown(ids);
          setQueue(allIds.filter((id) => !ids.includes(id)));
        }
      }
    } catch {
      /* ignore: progress just will not be restored */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(known));
    } catch {
      /* ignore */
    }
  }, [known, loaded]);

  useEffect(() => {
    setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined");
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!canSpeak) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      synth.speak(utterance);
    },
    [canSpeak]
  );

  const currentId = queue[0];
  const current = currentId ? wordById.get(currentId) : undefined;

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const markKnown = useCallback(() => {
    if (!currentId) return;
    stopSpeech();
    setKnown((k) => (k.includes(currentId) ? k : [...k, currentId]));
    setReview((r) => r.filter((id) => id !== currentId));
    setQueue((q) => q.slice(1));
    setFlipped(false);
  }, [currentId, stopSpeech]);

  const markReview = useCallback(() => {
    if (!currentId) return;
    stopSpeech();
    setReview((r) => (r.includes(currentId) ? r : [...r, currentId]));
    setQueue((q) => (q.length > 1 ? [...q.slice(1), q[0]] : q));
    setFlipped(false);
  }, [currentId, stopSpeech]);

  // Keyboard: right arrow = I know it, left arrow = Review again.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") markKnown();
      if (e.key === "ArrowLeft") markReview();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [markKnown, markReview]);

  function restart() {
    stopSpeech();
    setKnown([]);
    setReview([]);
    setQueue(allIds);
    setFlipped(false);
  }

  function shuffleQueue() {
    stopSpeech();
    setQueue((q) => shuffled(q));
    setFlipped(false);
  }

  // Swipe: right = I know it, left = Review again (same as the keyboard arrows). A tap still flips.
  // The distance lives in a ref so the end handler always sees the latest value.
  const [dragX, setDragX] = useState(0);
  const dx = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    moved.current = false;
    dx.current = 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!start.current) return;
    const x = e.touches[0].clientX - start.current.x;
    const y = e.touches[0].clientY - start.current.y;
    if (moved.current || (Math.abs(x) > 8 && Math.abs(x) > Math.abs(y))) {
      moved.current = true;
      dx.current = x;
      setDragX(x);
    }
  };
  const onTouchEnd = () => {
    const d = dx.current;
    start.current = null;
    dx.current = 0;
    setDragX(0);
    if (d > 90) markKnown();
    else if (d < -90) markReview();
  };

  const total = vocabulary.length;
  const knownCount = known.length;
  const progress = useMemo(() => Math.round((knownCount / total) * 100), [knownCount, total]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span>
            Learned {knownCount} of {total}
          </span>
          <span className="text-primary">{review.length} to review</span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={knownCount}
          aria-label="Words learned"
        >
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {current ? (
        <>
          <div
            className="relative h-80 w-full cursor-pointer touch-pan-y select-none sm:h-96"
            style={{
              perspective: "1200px",
              transform: dragX ? `translateX(${dragX}px) rotate(${dragX / 25}deg)` : undefined,
              transition: dragX ? "none" : "transform .25s ease-out",
            }}
            onClick={() => {
              if (moved.current) return void (moved.current = false);
              setFlipped((f) => !f);
            }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={() => { start.current = null; dx.current = 0; setDragX(0); }}
          >
            {dragX !== 0 && (
              <span aria-hidden className={`absolute top-4 z-10 rounded-full px-4 py-1.5 text-sm font-bold text-white shadow ${dragX > 0 ? "right-4 bg-emerald-700" : "left-4 bg-primary"}`} style={{ opacity: Math.min(1, Math.abs(dragX) / 90) }}>
                {dragX > 0 ? "I know it" : "Review again"}
              </span>
            )}
            {/* key = word id, so a new card mounts face-up instead of spinning back and revealing its answer */}
            <div
              key={current.id}
              className="relative h-full w-full transition-transform duration-500 motion-reduce:transition-none"
              style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
            >
              <div
                aria-hidden={flipped}
                style={faceStyle}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft"
              >
                <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                  {current.pos}
                </span>
                <h2 className="mt-5 break-words text-5xl font-bold text-slate-900 sm:text-6xl">{current.word}</h2>
                {canSpeak && !flipped && (
                  <div className="mt-6" onClick={(e) => e.stopPropagation()}>
                    <SpeakButton label={`Listen to ${current.word}`} onClick={() => speak(current.word)} />
                  </div>
                )}
                <p className="mt-6 text-sm text-slate-600">Tap to see the meaning<span className="sm:hidden"> · swipe → if you know it, ← to review</span></p>
              </div>

              <div
                aria-hidden={!flipped}
                style={{ ...faceStyle, transform: "rotateY(180deg)" }}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-slate-950 p-8 text-center text-white shadow-soft"
              >
                <p className="text-sm font-semibold text-rose-300">{current.word}</p>
                <h2 className="mt-3 font-bangla text-3xl font-bold leading-snug sm:text-4xl">{current.bangla}</h2>
                <p className="mt-6 max-w-md text-lg italic leading-8 text-slate-200">“{current.example}”</p>
                {canSpeak && flipped && (
                  <div className="mt-5 flex gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => speak(current.word)}
                      className="inline-flex min-h-tap items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/20"
                    >
                      <Volume2 size={16} /> Word
                    </button>
                    <button
                      type="button"
                      onClick={() => speak(current.example)}
                      className="inline-flex min-h-tap items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/20"
                    >
                      <Volume2 size={16} /> Sentence
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="mt-4 min-h-12 w-full rounded-full border border-slate-300 font-semibold text-slate-700 hover:border-primary hover:text-primary"
          >
            {flipped ? "Show word" : "Flip card"}
          </button>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={markReview}
              className="inline-flex items-center justify-center gap-2 min-h-12 rounded-full border-2 border-primary font-semibold text-primary transition hover:bg-rose-50"
            >
              <RotateCcw size={18} /> Review again
            </button>
            <button
              type="button"
              onClick={markKnown}
              className="inline-flex items-center justify-center gap-2 min-h-12 rounded-full bg-emerald-700 font-semibold text-white transition hover:bg-emerald-800"
            >
              <Check size={18} /> I know it
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span className="hidden sm:inline">Keyboard: ← Review again · → I know it</span>
            <button
              type="button"
              onClick={shuffleQueue}
              className="inline-flex min-h-tap items-center gap-2 font-semibold text-slate-700 hover:text-primary"
            >
              <Shuffle size={16} /> Shuffle
            </button>
          </div>
          {!canSpeak && loaded && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              Audio is not supported in this browser. Try Chrome, Edge or Safari to hear pronunciations.
            </p>
          )}
        </>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft" role="status">
          <p className="text-5xl">🎉</p>
          <h2 className="mt-4 text-2xl font-bold">You have learned all {total} words</h2>
          <p className="mt-2 text-slate-600">Great work. Restart to practise them again.</p>
          <button
            type="button"
            onClick={restart}
            className="mt-6 rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700"
          >
            Start again
          </button>
        </div>
      )}

      {current && knownCount > 0 && (
        <button type="button" onClick={restart} className="mt-6 text-sm text-slate-500 underline hover:text-primary">
          Reset progress
        </button>
      )}
    </div>
  );
}
