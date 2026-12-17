import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0A2F4E", 2: "#0E3D63" },
        wasa: {
          aqua: "#00A8DC", "aqua-2": "#0092C4", blue: "#0092C4", "blue-2": "#0079A6", sky: "#33B5E5",
          green: "#0FA36B", "green-2": "#0C8A58",
          orange: "#F08A3C", ink: "#13222F", muted: "#5D6C7B",
          bg: "#F4F7F9", line: "#E3EAEF",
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
