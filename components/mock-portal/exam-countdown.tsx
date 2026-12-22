"use client";

import { T } from "./portal-text";
import { useEffect, useState } from "react";

/** Live days / hours / minutes / seconds until the exam (09:00 Dhaka time on the exam day). */
export function ExamCountdown({ date }: { date: string }) {
  const target = new Date(`${date}T09:00:00+06:00`).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, target - (now ?? target));
  const parts: [number, string][] = [
    [Math.floor(left / 864e5), "days"],
    [Math.floor(left / 36e5) % 24, "hours"],
    [Math.floor(left / 6e4) % 60, "min"],
    [Math.floor(left / 1e3) % 60, "sec"],
  ];
  if (now != null && left === 0) return <p className="font-semibold"><T>Exam day has passed. Set your next exam date.</T></p>;
  return (
    <div className="grid grid-cols-4 gap-2" aria-live="off">
      {parts.map(([n, l]) => (
        <div key={l} className="rounded-xl bg-white/10 px-2 py-2.5 text-center">
          <p className="text-2xl font-bold tabular-nums">{now == null ? "–" : String(n).padStart(2, "0")}</p>
          <p className="text-xs text-white/70"><T>{l}</T></p>
        </div>
      ))}
    </div>
  );
}
