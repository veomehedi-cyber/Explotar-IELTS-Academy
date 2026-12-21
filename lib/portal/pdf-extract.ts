// Browser-only: turns a PDF file into text lines with font size and spacing, using pdf.js.
import type { RawLine } from "./pdf-import";

type Item = { str: string; transform: number[]; height: number; width: number };

export async function extractPdfLines(file: File): Promise<RawLine[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const out: RawLine[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const items = (content.items as Item[]).filter((i) => typeof i.str === "string" && i.str.trim());
    // Group items into lines by their baseline (y), top of the page first.
    const rows: { y: number; size: number; parts: { x: number; w: number; s: string }[] }[] = [];
    for (const it of items) {
      const y = it.transform[5];
      const size = Math.abs(it.transform[3]) || it.height;
      const row = rows.find((r) => Math.abs(r.y - y) < Math.max(2, size * 0.35));
      const part = { x: it.transform[4], w: it.width, s: it.str };
      if (row) { row.parts.push(part); row.size = Math.max(row.size, size); } else rows.push({ y, size, parts: [part] });
    }
    rows.sort((a, b) => b.y - a.y);
    let prevY: number | null = null;
    for (const r of rows) {
      r.parts.sort((a, b) => a.x - b.x);
      let text = "";
      let end = -Infinity;
      for (const part of r.parts) {
        if (text && part.x - end > 1.5) text += " ";
        text += part.s;
        end = part.x + part.w;
      }
      text = text.replace(/[\uE000-\uF8FF]/g, " ").replace(/\s+/g, " ").trim();
      if (text) out.push({ text, size: Math.round(r.size * 10) / 10, gap: prevY == null ? 999 : Math.round((prevY - r.y) * 10) / 10, page: p });
      prevY = r.y;
    }
  }
  return out;
}
