import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#101820", 2: "#1B2630" },
        paper: { DEFAULT: "#F7F4EE", 2: "#FFFFFF" },
        teal: { DEFAULT: "#0B7E70", 2: "#086358", soft: "#E3F0EC", mint: "#7FD6C2" },
        amber: { DEFAULT: "#D98E32", soft: "#F9EFDD" },
        wasa: {
          blue: "#0B7E70", "blue-2": "#086358", sky: "#3FB8AC",
          green: "#2E8B62", "green-2": "#24714F",
          orange: "#D98E32", ink: "#101820", muted: "#5B6770",
          bg: "#F7F4EE", line: "#E5E0D6",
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
