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
        background: "var(--background)",
        foreground: "var(--foreground)",
        atmos: {
          dark: "#060b14",
          card: "#0b1528",
          border: "#182b49",
          blue: "#1e40af",
          cyan: "#06b6d4",
          glow: "#0891b2",
        },
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "drift": "drift 12s linear infinite",
        "spin-slow": "spin 20s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        drift: {
          "0%": { transform: "translateX(0px) rotate(0deg)" },
          "50%": { transform: "translateX(25px) rotate(3deg)" },
          "100%": { transform: "translateX(0px) rotate(0deg)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
