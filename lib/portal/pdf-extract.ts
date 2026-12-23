// Browser-only: turns a PDF file into text lines with font size and spacing, using pdf.js.
import type { RawLine } from "./pdf-import";

type Item = { str: string; transform: number[]; height: number; width: number };

export async function extractPdfLines(file: File): Promise<RawLine[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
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

/**
 * Writing Task 1: a picture of the chart / diagram on a page. If the page holds an embedded image,
 * only that image is cut out; otherwise (charts drawn as vector graphics) the page below `fromTop`
 * (a fraction of the page height, e.g. the end of the task text) is used.
 */
export async function renderPdfFigure(file: File, pageNo: number, fromTop = 0): Promise<Blob | null> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  if (pageNo < 1 || pageNo > doc.numPages) return null;
  const page = await doc.getPage(pageNo);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;

  // Find the biggest embedded image by following the drawing transforms.
  const ops = await page.getOperatorList();
  const OPS = pdfjs.OPS as Record<string, number>;
  type M = [number, number, number, number, number, number];
  const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  let ctm: M = viewport.transform as M;
  const stack: M[] = [];
  let best: { x: number; y: number; w: number; h: number } | null = null;
  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i];
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() ?? ctm;
    else if (fn === OPS.transform) ctm = mul(ctm, ops.argsArray[i] as M);
    else if (fn === OPS.paintImageXObject || fn === OPS.paintJpegXObject || fn === OPS.paintInlineImageXObject) {
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => [ctm[0] * u + ctm[2] * v + ctm[4], ctm[1] * u + ctm[3] * v + ctm[5]]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const r = { x: Math.max(0, Math.min(...xs)), y: Math.max(0, Math.min(...ys)), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      if (r.w > 80 && r.h > 60 && (!best || r.w * r.h > best.w * best.h)) best = r;
    }
  }
  const crop = best ?? { x: 0, y: Math.round(canvas.height * Math.min(0.9, Math.max(0, fromTop))), w: canvas.width, h: canvas.height - Math.round(canvas.height * Math.min(0.9, Math.max(0, fromTop))) };
  const out = document.createElement("canvas");
  out.width = Math.round(Math.min(crop.w, canvas.width - crop.x)); out.height = Math.round(Math.min(crop.h, canvas.height - crop.y));
  const octx = out.getContext("2d");
  if (!octx || out.width < 10 || out.height < 10) return null;
  octx.fillStyle = "#fff"; octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(canvas, crop.x, crop.y, out.width, out.height, 0, 0, out.width, out.height);
  return await new Promise((res) => out.toBlob((b) => res(b), "image/png"));
}
