"use client";

import { useEffect, useRef } from "react";
import { drawEvidence, type Evidence } from "@/lib/portal/text-marks";

/** Result report: the text with a numbered box around the words each answer comes from. */
export function EvidencePassage({ setId, html, items }: { setId: string; html: string; items: { number: number; evidence: Evidence; tone: "ok" | "bad" }[] }) {
  const root = useRef<HTMLDivElement>(null);
  const data = JSON.stringify(items);
  useEffect(() => {
    if (!root.current) return;
    root.current.innerHTML = html;
    drawEvidence(root.current, JSON.parse(data));
    root.current.querySelectorAll<HTMLElement>("[data-n]").forEach((el) => { el.id = `ans-${setId}-${el.dataset.n}`; el.style.scrollMarginTop = "160px"; });
  }, [html, data, setId]);
  return <div ref={root} className="rich-content leading-8" />;
}
