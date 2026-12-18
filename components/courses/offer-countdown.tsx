"use client";

import { useEffect, useState } from "react";
import { bnDigits } from "@/lib/video";

const two = (n: number) => bnDigits(String(n).padStart(2, "0"));

/** Small live countdown to the end of the offer day (Asia/Dhaka). */
export function OfferCountdown({ date, dark }: { date: string; dark?: boolean }) {
  const end = new Date(`${date}T23:59:59+06:00`).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now == null || now > end) return null;
  const left = end - now;
  const parts: [string, string][] = [
    [bnDigits(String(Math.floor(left / 86_400_000))), "দিন"],
    [two(Math.floor(left / 3_600_000) % 24), "ঘণ্টা"],
    [two(Math.floor(left / 60_000) % 60), "মিনিট"],
    [two(Math.floor(left / 1000) % 60), "সেকেন্ড"],
  ];
  return (
    <div className="mt-2 flex flex-wrap gap-1.5 font-bangla" aria-label="Offer time left">
      {parts.map(([v, l]) => (
        <span key={l} className={`rounded-lg px-2 py-1 text-xs font-semibold tabular-nums ${dark ? "bg-white/10 text-white" : "bg-rose-50 text-primary"}`}>
          {v} {l}
        </span>
      ))}
    </div>
  );
}
