import type { Config } from "tailwindcss";

// Fluid type: headings scale smoothly between phone and desktop instead of jumping at breakpoints.
// Body text never goes below 16px; small print stays at 14px+.
const fluid = (min: number, max: number, minVw = 360, maxVw = 1200) => {
  const slope = (max - min) / (maxVw - minVw);
  const base = min - slope * minVw;
  return `clamp(${min / 16}rem, ${(base / 16).toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${max / 16}rem)`;
};

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  // hover: styles only apply on devices that can really hover, so taps never leave "stuck" hover states.
  future: { hoverOnlyWhenSupported: true },
  // Dark mode is opt-in per area (the student portal adds the `dark` class to its wrapper).
  darkMode: "class",
  theme: {
    extend: {
      colors: { primary: "#DC143C", crimson: "#DC143C" },
      fontFamily: { sans: ["var(--font-inter)", "sans-serif"], bangla: ["var(--font-hind)", "var(--font-inter)", "sans-serif"] },
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.25rem" }],
        sm: ["0.9375rem", { lineHeight: "1.5rem" }],
        base: ["1rem", { lineHeight: "1.7" }],
        lg: [fluid(17, 18), { lineHeight: "1.7" }],
        xl: [fluid(18, 20), { lineHeight: "1.5" }],
        "2xl": [fluid(21, 24), { lineHeight: "1.35" }],
        "3xl": [fluid(25, 30), { lineHeight: "1.3" }],
        "4xl": [fluid(28, 36), { lineHeight: "1.25" }],
        "5xl": [fluid(32, 48), { lineHeight: "1.2" }],
        "6xl": [fluid(36, 60), { lineHeight: "1.15" }],
      },
      spacing: { "safe-b": "env(safe-area-inset-bottom)", "safe-t": "env(safe-area-inset-top)" },
      minHeight: { tap: "44px" },
      minWidth: { tap: "44px" },
      boxShadow: { soft: "0 8px 30px rgba(15,23,42,.08)" },
      borderRadius: { "2xl": "1rem" },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "none" } },
        marquee: { to: { transform: "translateX(-50%)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        "fade-up": "fade-up .6s ease-out both",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
