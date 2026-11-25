import type { Config } from "tailwindcss";

// All colours point at the CSS variables in src/styles/tokens.css.
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: { xs: "400px", sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    extend: {
      colors: {
        bg: { 950: v("--bg-950"), 900: v("--bg-900"), 800: v("--bg-800"), 700: v("--bg-700") },
        teal: { 400: v("--teal-400") },
        cyan: { 500: v("--cyan-500") },
        blue: { 600: v("--blue-600") },
        orange: { 500: v("--orange-500"), 300: v("--orange-300") },
        ink: { 100: v("--text-100"), 300: v("--text-300"), 500: v("--text-500") },
        wa: v("--wa"),
        line: "var(--line)",
      },
      fontFamily: {
        display: "var(--font-display)",
        body: "var(--font-body)",
        mono: "var(--font-mono)",
        calli: "var(--font-calli)",
      },
      borderRadius: { chip: "12px", card: "20px", panel: "28px" },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22,1,0.36,1)",
        "in-out-smooth": "cubic-bezier(0.65,0,0.35,1)",
        snappy: "cubic-bezier(0.32,0.72,0,1)",
      },
      transitionDuration: { xs: "200ms", sm: "350ms", md: "600ms", lg: "900ms", xl: "1400ms" },
      boxShadow: {
        glow: "0 0 0 1px rgb(var(--teal-400) / 0.12), 0 18px 60px -18px rgb(var(--teal-400) / 0.28)",
        "glow-sm": "0 8px 30px -12px rgb(var(--teal-400) / 0.35)",
        "glow-wa": "0 10px 40px -10px rgb(var(--wa) / 0.55)",
        nozzle: "0 0 12px 2px rgb(var(--orange-500) / 0.8), 0 0 28px 6px rgb(var(--orange-300) / 0.35)",
      },
      spacing: { gutter: "var(--gutter)", section: "var(--section)" },
      maxWidth: { shell: "1320px" },
    },
  },
  plugins: [],
} satisfies Config;
