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
        ink: {
          DEFAULT: "var(--ink)",
          muted: "var(--ink-muted)",
        },
        paper: {
          DEFAULT: "var(--paper)",
          dark: "var(--paper-dark)",
          stripe: "var(--paper-stripe)",
        },
        status: {
          vacant: "var(--color-vacant)",
          talks: "var(--color-talks)",
          booked: "var(--color-booked)",
          copper: "var(--color-copper)",
        },
        diet: {
          veg: "var(--color-diet-veg)",
          nonveg: "var(--color-diet-nonveg)",
          jain: "var(--color-diet-jain)",
        },
      },
      fontFamily: {
        display: ["var(--font-sans)", "'Clash Display'", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "'Instrument Serif'", "Georgia", "serif"],
        sans: ["var(--font-sans)", "'Cabinet Grotesk'", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        kbtn: "0 7px 0 var(--btn-shadow, #0a110b), 0 14px 22px rgba(29, 42, 31, 0.25)",
        "kbtn-hover": "0 5px 0 var(--btn-shadow, #0a110b), 0 10px 16px rgba(29, 42, 31, 0.25)",
        "kbtn-active": "0 0 0 var(--btn-shadow, #0a110b), 0 4px 8px rgba(29, 42, 31, 0.2)",
      },
    },
  },
  plugins: [],
};

export default config;
