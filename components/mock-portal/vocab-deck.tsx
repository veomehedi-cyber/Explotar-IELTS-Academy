"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, PartyPopper, RotateCcw, Volume2, X } from "lucide-react";
import { reviewWord } from "@/app/mock-test/vocab-actions";
import { wordPen, type VocabCard } from "@/lib/portal/vocab";
import { T, RowPen } from "./portal-text";

function speak(text: string) {
  const s = typeof window !== "undefined" ? window.speechSynthesis : null;
  if (!s) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB"; u.rate = 0.9;
  const v = s.getVoices().find((x) => x.lang.startsWith("en-GB")) ?? s.getVoices().find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  s.cancel(); s.speak(u);
}

const LEVEL = { easy: "bg-emerald-100 text-emerald-800", medium: "bg-amber-100 text-amber-800", hard: "bg-rose-100 text-rose-800" } as Record<string, string>;

/** Flashcards: tap to flip, then "I knew it" or "Still learning". */
export function VocabDeck({ cards, emptyText, doneHref }: { cards: VocabCard[]; emptyText: string; doneHref?: string }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [rated, setRated] = useState<Record<string, boolean>>({});
  const [, start] = useTransition();

  if (!cards.length) return <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900"><T>{emptyText}</T></p>;

  const done = Object.keys(rated).length;
  if (i >= cards.length) {
    const known = Object.values(rated).filter(Boolean).length;
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <PartyPopper size={40} className="mx-auto text-amber-500" aria-hidden />
        <h2 className="mt-3 text-2xl font-bold"><T>Done for now!</T></h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400"><T>You knew</T> {known} <T>of</T> {done} <T>words. Words you are still learning will come back for review.</T></p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => { setI(0); setRated({}); setFlipped(false); }} className="inline-flex min-h-tap items-center gap-2 rounded-full border border-slate-300 px-5 font-semibold dark:border-slate-700"><RotateCcw size={16} /> <T>Go again</T></button>
          {doneHref && <Link href={doneHref} className="inline-flex min-h-tap items-center rounded-full bg-indigo-950 px-5 font-semibold text-white"><T>Review due words</T> →</Link>}
        </div>
      </div>
    );
  }

  const c = cards[i];
  const rate = (knew: boolean) => {
    setRated((r) => ({ ...r, [c.id]: knew }));
    start(() => { void reviewWord(c.id, knew); });
    setFlipped(false);
    setI(i + 1);
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${(i / cards.length) * 100}%` }} /></div>
        <span className="text-sm font-semibold text-slate-500">{i + 1} / {cards.length}</span>
      </div>

      <button type="button" onClick={() => setFlipped(!flipped)} aria-label={flipped ? "Show the word" : "Show the meaning"}
        className="relative block h-80 w-full [perspective:1200px]">
        <span className={`absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
          {/* Front */}
          <span className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-800 p-6 text-white shadow-xl [backface-visibility:hidden]">
            <span className="flex flex-wrap justify-center gap-1.5 text-xs font-semibold">
              {c.topic && <span className="rounded-full bg-white/15 px-2.5 py-1"><T>{c.topic}</T></span>}
              {c.part_of_speech && <span className="rounded-full bg-white/15 px-2.5 py-1"><T>{c.part_of_speech}</T></span>}
            </span>
            <span className="mt-4 text-4xl font-bold sm:text-5xl">{c.word}</span>
            {c.ipa && <span className="mt-2 font-mono text-lg text-white/70">{c.ipa}</span>}
            <span className="mt-6 text-sm text-white/60"><T>Tap to see the meaning</T></span>
          </span>
          {/* Back */}
          <span className="absolute inset-0 flex flex-col justify-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{c.word}</span>
              {c.level && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${LEVEL[c.level] ?? ""}`}><T>{c.level}</T></span>}
            </span>
            {c.meaning && <span className="text-slate-700 dark:text-slate-300">{c.meaning}</span>}
            <span className="font-bangla text-xl font-semibold text-primary">{c.bangla}</span>
            {c.example && <span className="rounded-xl bg-slate-50 p-3 italic text-slate-700 dark:bg-slate-800 dark:text-slate-300">“{c.example}”</span>}
          </span>
        </span>
      </button>

      <div className="mt-4 flex items-center justify-center gap-2">
        <button type="button" onClick={() => speak(c.word)} className="inline-flex min-h-tap items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"><Volume2 size={16} /> <T>Listen</T></button>
        {c.example && <button type="button" onClick={() => speak(c.example!)} className="inline-flex min-h-tap items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"><Volume2 size={16} /> <T>Example</T></button>}
        <RowPen {...wordPen(c)} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => rate(false)} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 font-bold text-rose-700 hover:bg-rose-100"><X size={20} /> <T>Still learning</T></button>
        <button type="button" onClick={() => rate(true)} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 font-bold text-emerald-700 hover:bg-emerald-100"><Check size={20} /> <T>I knew it</T></button>
      </div>
      <div className="mt-3 flex justify-between text-sm">
        <button type="button" disabled={i === 0} onClick={() => { setI(i - 1); setFlipped(false); }} className="inline-flex items-center gap-1 font-semibold text-slate-500 disabled:opacity-30"><ChevronLeft size={16} /> <T>Back</T></button>
        <button type="button" onClick={() => { setI(i + 1); setFlipped(false); }} className="inline-flex items-center gap-1 font-semibold text-slate-500"><T>Skip</T> <ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
