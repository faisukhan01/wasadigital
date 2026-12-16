import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#003366", 2: "#02427F" },
        wasa: {
          blue: "#0066CC", "blue-2": "#005BB5", sky: "#4A90E2",
          green: "#00B894", "green-2": "#009B7D",
          orange: "#FF8C42", ink: "#0B1F33", muted: "#5A6B80",
          bg: "#F6F8FB", line: "#E3E9F2",
        },
      },
      fontFamily: {
        ui: ["var(--font-ui)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
export default config;
