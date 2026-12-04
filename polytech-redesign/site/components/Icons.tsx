// নিজস্ব আইকন সেট: ৪৮×৪৮ গ্রিড, ২px রেখা, সোনালি অ্যাকসেন্ট।
// রেখার রং `color` থেকে আসে, অ্যাকসেন্ট `--ic-accent` থেকে।
import type { ReactNode } from "react";

type Size = "sm" | "md" | "lg" | undefined;

function Svg({ children, size, title }: { children: ReactNode; size?: Size; title?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`icon${size ? " " + size : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

const A = { fill: "var(--ic-accent)", stroke: "none" } as const;

/** গিয়ারের দাঁতওয়ালা পাথ তৈরি করে */
function gearPath(cx: number, cy: number, teeth: number, rOut: number, rIn: number) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const angles = [a, a + step * 0.18, a + step * 0.5, a + step * 0.68];
    const radii = [rIn, rOut, rOut, rIn];
    angles.forEach((ang, k) => {
      const x = cx + radii[k] * Math.cos(ang);
      const y = cy + radii[k] * Math.sin(ang);
      pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    });
  }
  return `M${pts.join(" L")} Z`;
}

const GEAR = gearPath(24, 24, 9, 19, 14.5);

export type IconName =
  | "notice" | "syllabus" | "result" | "teachers" | "career" | "hostel" | "academic" | "admission"
  | "search" | "arrow" | "phone" | "mail" | "pin" | "clock" | "download" | "print" | "menu" | "close"
  | "lock" | "check" | "lab" | "scholarship" | "briefcase" | "globe"
  | "t-civil" | "t-electrical" | "t-mechanical" | "t-power" | "t-electronics" | "t-computer"
  | "t-rac" | "t-mining" | "t-tourism";

export function Icon({ name, size, title }: { name: IconName; size?: Size; title?: string }) {
  switch (name) {
    /* ---------- সাধারণ ---------- */
    case "notice":
      return (
        <Svg size={size} title={title}>
          <path d="M13 11h18l6 6v24H13z" {...A} opacity={0.25} />
          <path d="M11 9h20l7 7v26H11z" />
          <path d="M31 9v7h7" />
          <path d="M17 23h15M17 29h15M17 35h9" />
          <circle cx="24" cy="8" r="3.5" {...A} />
          <circle cx="24" cy="8" r="3.5" />
        </Svg>
      );
    case "syllabus":
      return (
        <Svg size={size} title={title}>
          <path d="M9 13v29h21" />
          <path d="M14 6h17l6 6v24H14z" />
          <path d="M31 6v6h6" />
          <path d="M19 18h3M19 24h3M25 18h7M25 24h7M19 30h13" />
          <path d="M33 44l9-9 3.5 3.5-9 9H33z" {...A} />
        </Svg>
      );
    case "result":
      return (
        <Svg size={size} title={title}>
          <path d="M15 10h-4v33h26V10h-4" />
          <rect x="17" y="6" width="14" height="8" rx="1.5" {...A} />
          <rect x="17" y="6" width="14" height="8" rx="1.5" />
          <path d="M18 36v-6M24 36V22M30 36v-9" strokeWidth={3} />
        </Svg>
      );
    case "teachers":
      return (
        <Svg size={size} title={title}>
          <rect x="18" y="7" width="25" height="19" {...A} opacity={0.3} />
          <path d="M18 7h25v19H18z" />
          <path d="M23 13h11M23 18h7" />
          <path d="M15 31l9-9" />
          <circle cx="11" cy="24" r="4.5" {...A} />
          <circle cx="11" cy="24" r="4.5" />
          <path d="M3 43v-5a8 8 0 0 1 16 0v5" />
        </Svg>
      );
    case "career":
      return (
        <Svg size={size} title={title}>
          <path d="M24 4v5" />
          <circle cx="24" cy="12.5" r="3.5" {...A} />
          <circle cx="24" cy="12.5" r="3.5" />
          <path d="M22.4 15.6 12 42M25.6 15.6 36 42" />
          <path d="M15.5 33c5 3 12 3 17 0" />
          <path d="M8 44h8M32 44h8" />
        </Svg>
      );
    case "hostel":
      return (
        <Svg size={size} title={title}>
          <path d="M7 43V17l17-10 17 10v26" />
          <path d="M3 43h42" />
          <path d="M19 43V31h10v12" {...A} />
          <path d="M19 43V31h10v12" />
          <path d="M14 21h5M29 21h5M14 27h3M31 27h3" />
        </Svg>
      );
    case "academic":
      return (
        <Svg size={size} title={title}>
          <path d="M24 14c-5-4-12-4.5-19-2.5v27c7-2 14-1.5 19 2.5V14z" {...A} opacity={0.35} />
          <path d="M24 14c-5-4-12-4.5-19-2.5v27c7-2 14-1.5 19 2.5 5-4 12-4.5 19-2.5v-27C36 9.5 29 10 24 14z" />
          <path d="M24 14v27" />
          <path d="M30 20h7M30 26h7M30 32h5" />
        </Svg>
      );
    case "admission":
      return (
        <Svg size={size} title={title}>
          <path d="M3 18 24 8l21 10-21 10z" {...A} />
          <path d="M3 18 24 8l21 10-21 10z" />
          <path d="M11 22v10c7 6 19 6 26 0V22" />
          <path d="M45 18v11" />
          <circle cx="45" cy="31" r="1.8" />
        </Svg>
      );
    case "lab":
      return (
        <Svg size={size} title={title}>
          <path d="M19 5h10M21 5v13L9 39a3 3 0 0 0 2.6 4.5h24.8A3 3 0 0 0 39 39L27 18V5" />
          <path d="M13 32h22l4 7a3 3 0 0 1-2.6 4.5H11.6A3 3 0 0 1 9 39z" {...A} />
          <circle cx="22" cy="27" r="1.5" /><circle cx="27" cy="23" r="1" />
        </Svg>
      );
    case "scholarship":
      return (
        <Svg size={size} title={title}>
          <circle cx="24" cy="19" r="12" {...A} opacity={0.35} />
          <circle cx="24" cy="19" r="12" />
          <path d="M24 12l2 4.2 4.6.6-3.4 3.2.9 4.5L24 22.3 19.9 24.5l.9-4.5-3.4-3.2 4.6-.6z" />
          <path d="M17 29l-4 15 6-3 3 5 2-10M31 29l4 15-6-3-3 5-2-10" />
        </Svg>
      );
    case "briefcase":
      return (
        <Svg size={size} title={title}>
          <rect x="5" y="14" width="38" height="27" rx="2" />
          <path d="M17 14v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" />
          <path d="M5 25h38" />
          <rect x="20" y="22" width="8" height="6" {...A} />
          <rect x="20" y="22" width="8" height="6" />
        </Svg>
      );
    case "globe":
      return (
        <Svg size={size} title={title}>
          <circle cx="24" cy="24" r="19" />
          <path d="M5 24h38M24 5c6 6 6 32 0 38M24 5c-6 6-6 32 0 38" />
          <path d="M9 14h30M9 34h30" opacity={0.5} />
        </Svg>
      );
    case "search":
      return (
        <Svg size={size} title={title}>
          <circle cx="21" cy="21" r="13" />
          <path d="M15 17a7 7 0 0 1 6-4" stroke="var(--ic-accent)" />
          <path d="M31 31l11 11" strokeWidth={3.5} />
        </Svg>
      );
    case "arrow":
      return (
        <Svg size={size} title={title}>
          <path d="M7 24h32M29 13l11 11-11 11" strokeWidth={3} />
        </Svg>
      );
    case "phone":
      return (
        <Svg size={size} title={title}>
          <path d="M42 34v6a3 3 0 0 1-3.3 3A37 37 0 0 1 5 9.3 3 3 0 0 1 8 6h6a3 3 0 0 1 3 2.6c.3 2 .8 4 1.6 5.8a3 3 0 0 1-.7 3.2l-2.6 2.6a29 29 0 0 0 12.5 12.5l2.6-2.6a3 3 0 0 1 3.2-.7c1.8.8 3.8 1.3 5.8 1.6A3 3 0 0 1 42 34z" />
        </Svg>
      );
    case "mail":
      return (
        <Svg size={size} title={title}>
          <rect x="4" y="9" width="40" height="30" rx="2" />
          <path d="m4 12 20 14 20-14" />
        </Svg>
      );
    case "pin":
      return (
        <Svg size={size} title={title}>
          <path d="M39 20c0 12-15 24-15 24S9 32 9 20a15 15 0 0 1 30 0z" />
          <circle cx="24" cy="20" r="5.5" {...A} />
          <circle cx="24" cy="20" r="5.5" />
        </Svg>
      );
    case "clock":
      return (
        <Svg size={size} title={title}>
          <circle cx="24" cy="24" r="19" />
          <path d="M24 12v12l8 5" strokeWidth={2.6} />
          <path d="M24 5v3M24 40v3M5 24h3M40 24h3" />
        </Svg>
      );
    case "download":
      return (
        <Svg size={size} title={title}>
          <path d="M24 6v24M14 20l10 10 10-10" strokeWidth={2.8} />
          <path d="M6 32v8h36v-8" />
        </Svg>
      );
    case "print":
      return (
        <Svg size={size} title={title}>
          <path d="M13 17V6h22v11" />
          <rect x="5" y="17" width="38" height="17" rx="2" />
          <path d="M13 28h22v14H13z" {...A} opacity={0.4} />
          <path d="M13 28h22v14H13z" />
        </Svg>
      );
    case "menu":
      return (
        <Svg size={size} title={title}>
          <path d="M6 13h36M6 24h36M6 35h24" strokeWidth={3} />
        </Svg>
      );
    case "close":
      return (
        <Svg size={size} title={title}>
          <path d="M11 11l26 26M37 11 11 37" strokeWidth={3} />
        </Svg>
      );
    case "lock":
      return (
        <Svg size={size} title={title}>
          <rect x="9" y="21" width="30" height="22" rx="2" {...A} opacity={0.35} />
          <rect x="9" y="21" width="30" height="22" rx="2" />
          <path d="M15 21v-6a9 9 0 0 1 18 0v6" />
          <path d="M24 30v5" strokeWidth={3} />
        </Svg>
      );
    case "check":
      return (
        <Svg size={size} title={title}>
          <path d="M8 25l10 10 22-22" strokeWidth={3.5} />
        </Svg>
      );

    /* ---------- টেকনোলজি ---------- */
    case "t-civil": // ট্রাস ব্রিজ
      return (
        <Svg size={size} title={title}>
          <path d="M9 33h4v10H9zM35 33h4v10h-4z" {...A} />
          <path d="M3 33h42" strokeWidth={2.6} />
          <path d="M14 19h20" strokeWidth={2.6} />
          <path d="M7 33l7-14 5 14 5-14 5 14 5-14 7 14" />
          <path d="M3 43h42" strokeDasharray="2 3" />
        </Svg>
      );
    case "t-electrical": // প্লাগ ও সাইন তরঙ্গ
      return (
        <Svg size={size} title={title}>
          <path d="M14 22h20v6a10 10 0 0 1-20 0z" {...A} />
          <path d="M14 22h20v6a10 10 0 0 1-20 0z" />
          <path d="M19 22v-9M29 22v-9" strokeWidth={2.6} />
          <path d="M24 38v7" />
          <path d="M3 9c3-5 6-5 9 0s6 5 9 0" opacity={0.7} />
        </Svg>
      );
    case "t-mechanical": // গিয়ার
      return (
        <Svg size={size} title={title}>
          <path d={GEAR} />
          <circle cx="24" cy="24" r="7" {...A} />
          <circle cx="24" cy="24" r="7" />
          <circle cx="24" cy="24" r="2" />
        </Svg>
      );
    case "t-power": // ট্রান্সমিশন টাওয়ার
      return (
        <Svg size={size} title={title}>
          <path d="M24 3 14 45M24 3l10 42" />
          <path d="M7 12h34M11 19h26M18 27h12M16 36h16" />
          <path d="M18 27l14 9M30 27l-14 9M20 19l8 8M28 19l-8 8" opacity={0.65} />
          <circle cx="7" cy="14.5" r="2.2" {...A} /><circle cx="41" cy="14.5" r="2.2" {...A} />
          <circle cx="11" cy="21.5" r="2.2" {...A} /><circle cx="37" cy="21.5" r="2.2" {...A} />
        </Svg>
      );
    case "t-electronics": // আইসি চিপ
      return (
        <Svg size={size} title={title}>
          <rect x="13" y="13" width="22" height="22" rx="1.5" {...A} opacity={0.4} />
          <rect x="13" y="13" width="22" height="22" rx="1.5" />
          <path d="M19 13V6M24 13V6M29 13V6M19 35v7M24 35v7M29 35v7M13 19H6M13 24H6M13 29H6M35 19h7M35 24h7M35 29h7" />
          <circle cx="18.5" cy="18.5" r="1.6" fill="currentColor" stroke="none" />
          <path d="M20 29h8" />
        </Svg>
      );
    case "t-computer": // মনিটর ও কোড
      return (
        <Svg size={size} title={title}>
          <rect x="5" y="7" width="38" height="26" rx="2" {...A} opacity={0.3} />
          <rect x="5" y="7" width="38" height="26" rx="2" />
          <path d="M18 42h12M24 33v9" />
          <path d="M17 15l-5 5 5 5M31 15l5 5-5 5M26 13l-4 14" strokeWidth={2.4} />
        </Svg>
      );
    case "t-rac": // ফ্যান ও তুষারকণা
      return (
        <Svg size={size} title={title}>
          <circle cx="24" cy="24" r="19" />
          {[0, 120, 240].map((r) => (
            <path key={r} d="M24 20.5c-1-6 1.5-10.5 6.5-11.5 2.5 5-.5 9.5-6.5 11.5z" transform={`rotate(${r} 24 24)`} {...A} />
          ))}
          {[0, 120, 240].map((r) => (
            <path key={"o" + r} d="M24 20.5c-1-6 1.5-10.5 6.5-11.5 2.5 5-.5 9.5-6.5 11.5z" transform={`rotate(${r} 24 24)`} />
          ))}
          <circle cx="24" cy="24" r="3" />
        </Svg>
      );
    case "t-mining": // হেলমেট ও বাতি
      return (
        <Svg size={size} title={title}>
          <path d="M8 32a16 15 0 0 1 32 0" />
          <path d="M20 17.5V12h8v5.5" />
          <path d="M3 32h42v5H3z" />
          <circle cx="24" cy="26" r="4.5" {...A} />
          <circle cx="24" cy="26" r="4.5" />
          <path d="M24 6V3M15 8l-2-2.5M33 8l2-2.5" stroke="var(--ic-accent)" />
        </Svg>
      );
    case "t-tourism": // হোটেল সার্ভিস বেল
      return (
        <Svg size={size} title={title}>
          <path d="M9 35a15 15 0 0 1 30 0z" {...A} opacity={0.45} />
          <path d="M9 35a15 15 0 0 1 30 0z" />
          <path d="M5 39h38" strokeWidth={2.6} />
          <path d="M24 20v-4M20 16h8" />
          <path d="M16 29a9 9 0 0 1 5-6" opacity={0.6} />
          <path d="M40 6v8M36 10h8" stroke="var(--ic-accent)" />
        </Svg>
      );
  }
}
