"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  MAX_RAW,
  averageBand,
  bandLabel,
  formatBand,
  isValidBand,
  isValidRaw,
  overallBand,
  rawToBand,
  type TestType,
} from "@/lib/ielts-bands";

type Field = { status: "empty" } | { status: "invalid" } | { status: "ok"; value: number };

function parseRaw(text: string): Field {
  if (text.trim() === "") return { status: "empty" };
  const n = Number(text);
  return isValidRaw(n) ? { status: "ok", value: n } : { status: "invalid" };
}

function parseBand(text: string): number | null {
  if (text === "") return null;
  const n = Number(text);
  return isValidBand(n) ? n : null;
}

// 0, 0.5, 1 ... 9
const bandChoices: number[] = Array.from({ length: 19 }, (_, i) => i / 2);

const field =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100 aria-[invalid=true]:border-primary";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 2);
}

function BandCard({ label, band, note }: { label: string; band: number | null; note?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-2 text-4xl font-bold ${band === null ? "text-slate-300" : "text-slate-900"}`}>
        {band === null ? "–" : formatBand(band)}
      </p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

export function BandCalculator() {
  const [type, setType] = useState<TestType>("academic");
  // "raw": Listening/Reading as correct answers out of 40. "band": every module as a band (0–9).
  const [mode, setMode] = useState<"raw" | "band">("raw");
  const [listeningBandIn, setListeningBandIn] = useState("");
  const [readingBandIn, setReadingBandIn] = useState("");
  const [listening, setListening] = useState("");
  const [reading, setReading] = useState("");
  const [writing, setWriting] = useState("");
  const [speaking, setSpeaking] = useState("");

  const listeningField = parseRaw(listening);
  const readingField = parseRaw(reading);

  const result = useMemo(() => {
    const lf = parseRaw(listening);
    const rf = parseRaw(reading);
    const listeningBand = mode === "band" ? parseBand(listeningBandIn) : lf.status === "ok" ? rawToBand("listening", type, lf.value) : null;
    const readingBand = mode === "band" ? parseBand(readingBandIn) : rf.status === "ok" ? rawToBand("reading", type, rf.value) : null;
    const writingBand = parseBand(writing);
    const speakingBand = parseBand(speaking);
    const known = [listeningBand, readingBand, writingBand, speakingBand].filter(
      (b): b is number => b !== null
    );
    const complete = known.length === 4;
    return {
      listeningBand,
      readingBand,
      writingBand,
      speakingBand,
      missing: 4 - known.length,
      overall: complete ? overallBand(known) : null,
      average: complete ? averageBand(known) : null,
    };
  }, [type, mode, listening, reading, listeningBandIn, readingBandIn, writing, speaking]);

  function reset() {
    setListening("");
    setReading("");
    setListeningBandIn("");
    setReadingBandIn("");
    setWriting("");
    setSpeaking("");
  }

  const hasInput = listening !== "" || reading !== "" || listeningBandIn !== "" || readingBandIn !== "" || writing !== "" || speaking !== "";
  const bandSelect = (id: string, label: string, value: string, set: (v: string) => void) => (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</label>
      <select id={id} value={value} onChange={(e) => set(e.target.value)} className={field}>
        <option value="">Select band</option>
        {bandChoices.map((b) => (
          <option key={b} value={b}>{formatBand(b)}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8"
        aria-label="IELTS band score inputs"
      >
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-slate-900">Test type</legend>
          <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
            {(["academic", "general"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={`min-h-tap rounded-full px-5 text-sm font-semibold capitalize transition ${
                  type === t ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:text-primary"
                }`}
              >
                {t === "general" ? "General Training" : "Academic"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Listening uses the same table for both. Reading conversion differs between Academic and General Training.
          </p>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-slate-900">I know my…</legend>
          <div className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-slate-50 p-1 sm:rounded-full">
            {([["raw", "Correct answers (out of 40)"], ["band", "Band scores"]] as const).map(([m, l]) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`min-h-tap rounded-full px-5 text-sm font-semibold transition ${mode === m ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:text-primary"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          {mode === "band" ? (
            <>
              {bandSelect("listening-band", "Listening band", listeningBandIn, setListeningBandIn)}
              {bandSelect("reading-band", "Reading band", readingBandIn, setReadingBandIn)}
            </>
          ) : (
          <>
          <div>
            <label htmlFor="listening" className="mb-2 block text-sm font-semibold">
              Listening (raw score out of {MAX_RAW})
            </label>
            <input
              id="listening"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 32"
              value={listening}
              onChange={(e) => setListening(digitsOnly(e.target.value))}
              aria-invalid={listeningField.status === "invalid"}
              aria-describedby="listening-error"
              className={field}
            />
            <p id="listening-error" className="mt-1.5 min-h-5 text-sm text-primary">
              {listeningField.status === "invalid" ? `Enter a whole number from 0 to ${MAX_RAW}.` : ""}
            </p>
          </div>
          <div>
            <label htmlFor="reading" className="mb-2 block text-sm font-semibold">
              Reading (raw score out of {MAX_RAW})
            </label>
            <input
              id="reading"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 30"
              value={reading}
              onChange={(e) => setReading(digitsOnly(e.target.value))}
              aria-invalid={readingField.status === "invalid"}
              aria-describedby="reading-error"
              className={field}
            />
            <p id="reading-error" className="mt-1.5 min-h-5 text-sm text-primary">
              {readingField.status === "invalid" ? `Enter a whole number from 0 to ${MAX_RAW}.` : ""}
            </p>
          </div>
          </>
          )}
          <div>
            <label htmlFor="writing" className="mb-2 block text-sm font-semibold">
              Writing band
            </label>
            <select id="writing" value={writing} onChange={(e) => setWriting(e.target.value)} className={field}>
              <option value="">Select band</option>
              {bandChoices.map((b) => (
                <option key={b} value={b}>
                  {formatBand(b)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="speaking" className="mb-2 block text-sm font-semibold">
              Speaking band
            </label>
            <select id="speaking" value={speaking} onChange={(e) => setSpeaking(e.target.value)} className={field}>
              <option value="">Select band</option>
              {bandChoices.map((b) => (
                <option key={b} value={b}>
                  {formatBand(b)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          disabled={!hasInput}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary disabled:opacity-40"
        >
          <RotateCcw size={16} /> Clear scores
        </button>
      </form>

      <section aria-live="polite" aria-label="Your band scores" className="space-y-4 lg:sticky lg:top-28 lg:h-fit">
        <div className="grid grid-cols-2 gap-4">
          <BandCard label="Listening" band={result.listeningBand} />
          <BandCard label="Reading" band={result.readingBand} />
          <BandCard label="Writing" band={result.writingBand} />
          <BandCard label="Speaking" band={result.speakingBand} />
        </div>
        <div className="rounded-3xl bg-slate-950 p-7 text-center text-white">
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-rose-300">Overall band</p>
          <p className="mt-3 text-7xl font-bold">{result.overall === null ? "–" : formatBand(result.overall)}</p>
          {result.overall !== null && result.average !== null ? (
            <>
              <p className="mt-2 text-lg text-slate-200">{bandLabel(result.overall)}</p>
              <p className="mt-3 text-sm text-slate-400">
                Average of the four bands: {result.average.toFixed(3).replace(/0+$/, "").replace(/\.$/, ".0")}, rounded to
                the nearest half band.
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-400">
              Enter {result.missing} more {result.missing === 1 ? "score" : "scores"} to see your overall band.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
