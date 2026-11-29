import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { primary: "#DC143C", crimson: "#DC143C" }, fontFamily: { sans: ["var(--font-inter)", "sans-serif"], bangla: ["var(--font-hind)", "sans-serif"] }, boxShadow: { soft: "0 8px 30px rgba(15,23,42,.08)" }, borderRadius: { "2xl": "1rem" } } }, plugins: [] };
export default config;
