import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary:   "#050505",
          secondary: "#0a0a0a",
          card:      "#0f0f0f",
          elevated:  "#141414",
        },
        border: {
          DEFAULT: "#1c1c1c",
          hover:   "#e63946",
          subtle:  "#111111",
        },
        brand: {
          DEFAULT: "#e63946",
          dark:    "#c1121f",
          light:   "#ff6b75",
          50:  "#fff0f0",
          100: "#ffd6d8",
          200: "#ffb0b4",
          300: "#ff7f85",
          400: "#ff4d55",
          500: "#e63946",
          600: "#c1121f",
          700: "#a00f1a",
          800: "#7d0d14",
          900: "#5a0a0f",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "ui-monospace", "monospace"],
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(230,57,70,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(230,57,70,0.04) 1px, transparent 1px)",
        "hero-glow":    "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(230,57,70,0.12), transparent)",
        "card-shine":   "linear-gradient(135deg, rgba(255,255,255,0.02) 0%, transparent 50%)",
      },
      backgroundSize: { "grid": "40px 40px" },
      boxShadow: {
        "glow-sm": "0 0 12px rgba(230,57,70,0.2)",
        "glow-md": "0 0 24px rgba(230,57,70,0.25)",
        "glow-lg": "0 0 48px rgba(230,57,70,0.15)",
        "card":    "0 1px 3px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02)",
      },
    },
  },
  plugins: [],
};

export default config;
