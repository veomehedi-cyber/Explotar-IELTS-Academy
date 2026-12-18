import Link from "next/link";
import { CalendarCheck, Compass } from "lucide-react";

// The flight path, in the 1600 × 900 scene. The plane and its contrail both follow it.
const FLIGHT = "M -320 780 C 260 650, 760 520, 1920 110";

/** Cinematic full-screen hero: dusk sky, drifting clouds and an airliner flying across with a contrail. */
export function SkyHero({ title, text }: { title: string; text: string }) {
  return (
    <section className="sky-scene relative isolate flex min-h-[88svh] items-center overflow-hidden text-white sm:min-h-[92vh]">
      <div aria-hidden className="sky-stars absolute inset-0" />
      <div aria-hidden className="sky-sun absolute -bottom-40 right-[8%] h-[34rem] w-[34rem] rounded-full sm:h-[44rem] sm:w-[44rem]" />

      {/* far clouds */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="sky-cloud sky-cloud-far left-0 top-[18%] h-10 w-72" style={{ animationDelay: "-20s" }} />
        <span className="sky-cloud sky-cloud-far left-0 top-[30%] h-8 w-56" style={{ animationDelay: "-48s" }} />
        <span className="sky-cloud sky-cloud-mid left-0 top-[46%] h-14 w-96" style={{ animationDelay: "-10s" }} />
      </div>

      {/* plane + contrail */}
      <svg aria-hidden viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="trail" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity=".85" />
          </linearGradient>
          <linearGradient id="hull" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#cbd5e1" />
          </linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <path d={FLIGHT} fill="none" stroke="url(#trail)" strokeWidth="4" strokeLinecap="round" className="sky-trail" filter="url(#glow)" />
        <path d={FLIGHT} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" className="sky-trail" />
        <g>
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" path={FLIGHT} />
          <g transform="translate(-110 -38) scale(1)">
            {/* far wing */}
            <path d="M118 30 L150 2 L166 2 L142 32 Z" fill="#94a3b8" />
            {/* tail fin */}
            <path d="M6 34 L-6 6 L10 6 L34 32 Z" fill="#e11d48" />
            {/* fuselage */}
            <path d="M0 34 C 0 28, 20 26, 40 26 L 186 26 C 206 26, 222 32, 224 38 C 222 44, 206 48, 186 48 L 30 48 C 14 48, 0 42, 0 34 Z" fill="url(#hull)" />
            {/* stripe */}
            <path d="M30 42 L 200 42 C 206 42, 212 44, 216 44 L 30 46 Z" fill="#e11d48" opacity=".9" />
            {/* windows */}
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={52 + i * 9} y={32} width="4.5" height="4.5" rx="1.2" fill="#fde68a" opacity=".95" />
            ))}
            <path d="M206 31 C 212 32, 217 34, 219 37 L 206 37 Z" fill="#1e293b" />
            {/* near wing + engine */}
            <path d="M104 44 L 150 84 L 168 84 L 140 44 Z" fill="#e2e8f0" />
            <rect x="122" y="58" width="26" height="9" rx="4.5" fill="#94a3b8" />
            {/* tail plane */}
            <path d="M10 40 L -4 54 L 8 54 L 30 42 Z" fill="#cbd5e1" />
            {/* beacons */}
            <circle className="sky-beacon" cx="168" cy="84" r="2.8" fill="#4ade80" />
            <circle className="sky-beacon" cx="-6" cy="6" r="2.8" fill="#f43f5e" />
          </g>
        </g>
      </svg>

      {/* near clouds over the plane's path */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="sky-cloud sky-cloud-near left-0 top-[64%] h-24 w-[32rem]" style={{ animationDelay: "-6s" }} />
        <span className="sky-cloud sky-cloud-mid left-0 top-[78%] h-20 w-[40rem]" style={{ animationDelay: "-30s" }} />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950 to-transparent" />

      <div className="container-page relative z-10 py-24">
        <p className="sky-title inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[.2em] backdrop-blur">
          <Compass size={14} aria-hidden /> Study abroad counselling
        </p>
        <h1 className="sky-title-2 mt-6 max-w-3xl font-bangla text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        <p className="sky-title-3 mt-6 max-w-2xl text-base leading-8 text-white/80 sm:text-lg">{text}</p>
        <div className="sky-title-3 mt-9 flex flex-wrap gap-3">
          <Link href="#book" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 font-semibold text-slate-950 shadow-lg shadow-black/30 transition hover:bg-rose-50">
            <CalendarCheck size={18} aria-hidden /> Book a counselling session
          </Link>
          <Link href="#guide" className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-7 font-semibold text-white backdrop-blur transition hover:bg-white/10">
            Explore the guide
          </Link>
        </div>
      </div>
    </section>
  );
}
