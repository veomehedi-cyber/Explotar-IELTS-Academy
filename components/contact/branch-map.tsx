"use client";

import { useState } from "react";
import { Clock, MapPin, Phone } from "lucide-react";
import type { Branch } from "@/lib/site";

export function BranchMap({ branches }: { branches: Branch[] }) {
  const [activeId, setActiveId] = useState(branches[0].id);
  const active = branches.find((b) => b.id === activeId) ?? branches[0];
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(active.mapQuery)}&output=embed`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(active.mapQuery)}`;

  return (
    <div>
      <ul className="grid gap-5 md:grid-cols-3">
        {branches.map((b) => {
          const selected = b.id === activeId;
          return (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => setActiveId(b.id)}
                aria-pressed={selected}
                className={`h-full w-full rounded-2xl border p-6 text-left transition ${
                  selected
                    ? "border-primary bg-rose-50/60 shadow-soft"
                    : "border-slate-200 bg-white hover:border-primary/50 hover:shadow-sm"
                }`}
              >
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-primary">{b.label}</span>
                <h3 className="mt-4 text-xl font-bold text-slate-900">{b.name}</h3>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li className="flex gap-2.5">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-primary" />
                    <span>{b.address ?? "Address shared on request. Please contact us."}</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Phone size={17} className="mt-0.5 shrink-0 text-primary" />
                    <span>{b.phone}</span>
                  </li>
                  <li className="flex gap-2.5">
                    <Clock size={17} className="mt-0.5 shrink-0 text-primary" />
                    <span>{b.hours}</span>
                  </li>
                </ul>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 shadow-soft">
        <iframe
          key={active.id}
          title={`Map of Explotar IELTS Academy, ${active.name}`}
          src={embed}
          width="100%"
          height="420"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <a
        href={directions}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary hover:bg-primary hover:text-white"
      >
        Get directions to {active.name}
      </a>
    </div>
  );
}
