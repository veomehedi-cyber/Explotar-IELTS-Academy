"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { parseListeningPdf, parseReadingPdf, parseSpeakingPdf, parseWritingPdf } from "@/lib/portal/pdf-import";
import { fromPdf, type EditTest } from "@/lib/portal/test-draft";
import type { Skill } from "@/lib/portal/paper";
import { TestEditor } from "./test-editor";
import { btnGhost, Notice } from "./ui";

const PARSE = { listening: parseListeningPdf, reading: parseReadingPdf, writing: parseWritingPdf, speaking: parseSpeakingPdf };
const TEXT: Record<Skill, [string, string]> = {
  reading: ["Choose an IELTS Reading PDF", "Passages, question groups, question types and options are detected. Then you check them side by side and add the answers."],
  listening: ["Choose the Listening question paper (PDF)", "Parts, question groups, question types and options are detected. Then you add the recording and the answers."],
  writing: ["Choose the Writing PDF (Task 1 and Task 2)", "The tasks are detected and the Task 1 chart is cut out of the PDF."],
  speaking: ["Choose the Speaking PDF (Parts 1, 2 and 3)", "Questions for Parts 1 and 3 and the Part 2 cue card are detected."],
};

/** Upload a test PDF, then check it and add the answers in the test editor. */
export function PdfImporter({ afterSave, skill }: { afterSave: string; skill: Skill }) {
  const [reading, setReading] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<{ test: EditTest; file: string; warnings: string[] } | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) { setError("Please choose a PDF file."); return; }
    if (file.size > 25 * 1024 * 1024) { setError("The PDF is larger than 25 MB."); return; }
    setError(""); setReading(file.name);
    try {
      const { extractPdfLines, renderPdfFigure } = await import("@/lib/portal/pdf-extract");
      const d = PARSE[skill](await extractPdfLines(file));
      if (!d.passages.length) { setError(d.warnings[0] ?? "Nothing was found in this PDF."); return; }
      // A heading repeated in the paper can report questions as missing that were found under the next heading.
      const found = new Set(d.passages.flatMap((p) => p.questions.map((q) => q.number)));
      d.warnings = d.warnings.filter((w) => {
        const one = w.match(/^Question (\d+): not found/), range = w.match(/^Questions (\d+)[–-](\d+): no text found/);
        if (one) return !found.has(Number(one[1]));
        return !range || !Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, i) => Number(range[1]) + i).every((n) => found.has(n));
      });
      // Writing Task 1: cut the chart / diagram out of the PDF and upload it.
      if (skill === "writing") for (const p of d.passages) {
        if (!p.figure) continue;
        try {
          const blob = await renderPdfFigure(file, p.figure.page, p.figure.fromTop);
          if (blob) { const { uploadToMedia } = await import("./media-upload"); p.image = await uploadToMedia(new File([blob], `task${p.part}-chart.png`, { type: "image/png" }), "writing"); }
        } catch (e) { console.error(e); d.warnings.push(`Task ${p.part}: the chart could not be cut out. Add the picture yourself.`); }
      }
      setDraft({ test: fromPdf(d, skill, d.title || file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim()), file: file.name, warnings: d.warnings });
    } catch (e) {
      console.error(e);
      setError("Could not read this PDF. If it is a scanned image, it has no text to detect.");
    } finally { setReading(""); }
  };

  if (draft) {
    const n = draft.test.sets.reduce((a, s) => a + s.questions.length, 0);
    return (
      <TestEditor initial={draft.test} back={afterSave} header={<>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
          <CheckCircle2 size={20} aria-hidden />
          <p className="flex-1 font-semibold">Found {draft.test.sets.length} part{draft.test.sets.length === 1 ? "" : "s"} and {n} questions in {draft.file}.</p>
          <button type="button" className={btnGhost} onClick={() => { if (confirm("Start again with another PDF? What you typed here is lost.")) setDraft(null); }}>Choose another PDF</button>
        </div>
        {draft.warnings.length > 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="mb-1 flex items-center gap-2 font-bold"><AlertTriangle size={16} aria-hidden /> Please check</p>
            <ul className="list-disc pl-5">{draft.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          </div>
        )}
      </>} />
    );
  }
  return (
    <div className="space-y-4">
      {error && <Notice tone="error">{error}</Notice>}
      <label className={`flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition ${reading ? "border-indigo-300 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/40"}`}>
        <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={Boolean(reading)} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        {reading ? <Loader2 size={40} className="animate-spin text-indigo-600" aria-hidden /> : <FileUp size={40} className="text-indigo-600" aria-hidden />}
        <span className="text-lg font-bold">{reading ? `Reading ${reading}…` : TEXT[skill][0]}</span>
        <span className="max-w-lg text-sm text-slate-600">{TEXT[skill][1]}</span>
      </label>
      <p className="text-xs text-slate-500">Only upload material your academy owns or has permission to use.</p>
    </div>
  );
}
