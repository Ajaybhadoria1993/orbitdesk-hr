import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "hsl(var(--canvas))",
        ink: "hsl(var(--ink))",
        muted: "hsl(var(--muted))",
        line: "hsl(var(--line))",
        brand: "hsl(var(--brand))",
        "brand-dark": "hsl(var(--brand-dark))",
      },
      boxShadow: {
        panel: "0 20px 60px -30px rgba(15, 23, 42, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
