import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101114",
        surface: "#202329",
        surface2: "#191B20",
        line: "#2C3038",
        neon: "#39D98A",
        amber: "#FF9F43",
        muted: "#9AA3AF",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -12px rgba(57,217,138,0.55)",
        card: "0 18px 40px -28px rgba(0,0,0,0.9)",
      },
      keyframes: {
        fadeUp: { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulseSoft: { "0%,100%": { opacity: "0.55" }, "50%": { opacity: "1" } },
      },
      animation: {
        fadeUp: "fadeUp .6s cubic-bezier(.2,.7,.2,1) both",
        pulseSoft: "pulseSoft 3.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
