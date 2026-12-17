import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#0A6CFF", 2: "#0854CC", deep: "#0A2540" },
        aqua: { DEFAULT: "#22D3EE", soft: "#E6F6FE" },
        tint: { DEFAULT: "#F4F8FF", 2: "#EAF2FF" },
        navy: { DEFAULT: "#0A2540", 2: "#0E3A66" },
        wasa: {
          blue: "#0A6CFF", "blue-2": "#0854CC", sky: "#38BDF8",
          green: "#159947", "green-2": "#0F7A38",
          orange: "#F59E0B", ink: "#0A2540", muted: "#5B6B82",
          bg: "#F6F9FF", line: "#E3EAF5", "line-2": "#D3DDEC",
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
