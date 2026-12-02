"use client";

import { useEffect, useState } from "react";

const bn = (n: number) => String(n).padStart(2, "0").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** Live countdown to the end of `date` (Asia/Dhaka). */
export function Countdown({ date, label }: { date: string; label: string }) {
  const end = new Date(`${date}T23:59:59+06:00`).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, end - (now ?? end));
  const parts: [number, string][] = [
    [Math.floor(left / 86_400_000), "দিন"],
    [Math.floor(left / 3_600_000) % 24, "ঘণ্টা"],
    [Math.floor(left / 60_000) % 60, "মিনিট"],
    [Math.floor(left / 1000) % 60, "সেকেন্ড"],
  ];
  return (
    <div className="text-center">
      <p className="text-sm font-semibold text-slate-600">{label}</p>
      <div className="mt-3 flex justify-center gap-2 sm:gap-3" aria-live="off">
        {parts.map(([v, l]) => (
          <div key={l} className="w-16 rounded-2xl border border-rose-100 bg-white px-2 py-2.5 shadow-soft sm:w-20">
            <p className="font-bangla text-2xl font-bold tabular-nums text-slate-950 sm:text-3xl">{now == null ? "--" : bn(v)}</p>
            <p className="font-bangla text-xs text-slate-500">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
