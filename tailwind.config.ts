import type { Config } from "tailwindcss";

/**
 * Tailwind reads the CSS variables defined in src/app/globals.css, so a token change there
 * restyles every screen. Prefer the semantic names (canvas, surface, line, fg, brand, status-*).
 * The older names (ink, paper) remain as aliases for screens not yet migrated.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic tokens
        canvas: "var(--bg-canvas)",
        surface: {
          DEFAULT: "var(--bg-surface)",
          raised: "var(--bg-raised)",
          sunken: "var(--bg-sunken)",
        },
        line: {
          subtle: "var(--line-subtle)",
          DEFAULT: "var(--line-default)",
          strong: "var(--line-strong)",
        },
        fg: {
          strong: "var(--text-strong)",
          DEFAULT: "var(--text-default)",
          muted: "var(--text-muted)",
          faint: "var(--text-faint)",
        },
        brand: {
          DEFAULT: "var(--brand)",
          strong: "var(--brand-strong)",
          soft: "var(--brand-soft)",
          mid: "var(--brand-mid)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          strong: "var(--accent-strong)",
          soft: "var(--accent-soft)",
          ink: "var(--accent-ink)",
        },
        signal: {
          DEFAULT: "var(--signal)",
          soft: "var(--signal-soft)",
          ink: "var(--signal-ink)",
        },
        // Calendar board: its own frame and grid, distinct from card borders
        frame: {
          DEFAULT: "var(--frame)",
          on: "var(--on-frame)",
          grid: "var(--grid-line)",
        },
        // Status: solid, soft fill, text ink
        "status-vacant": { DEFAULT: "var(--status-vacant)", soft: "var(--status-vacant-soft)", ink: "var(--status-vacant-ink)" },
        "status-talks": { DEFAULT: "var(--status-talks)", soft: "var(--status-talks-soft)", ink: "var(--status-talks-ink)" },
        "status-booked": { DEFAULT: "var(--status-booked)", soft: "var(--status-booked-soft)", ink: "var(--status-booked-ink)" },
        "status-done": { DEFAULT: "var(--status-done)", soft: "var(--status-done-soft)" },

        // shadcn / 21st.dev compatible semantic tokens
        background: "var(--color-background)",
        foreground: "var(--color-foreground)",
        card: {
          DEFAULT: "var(--color-card)",
          foreground: "var(--color-card-foreground)",
        },
        muted: {
          DEFAULT: "var(--color-muted)",
          foreground: "var(--color-muted-foreground)",
        },
        border: "var(--color-border)",
        ring: "var(--color-ring)",
        chart: {
          1: "var(--chart-1)",
          2: "var(--chart-2)",
          3: "var(--chart-3)",
          4: "var(--chart-4)",
          5: "var(--chart-5)",
        },

        // Legacy aliases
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
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        token: "var(--radius-sm)",
        "token-md": "var(--radius-md)",
        "token-lg": "var(--radius-lg)",
        "token-xl": "var(--radius-xl)",
      },
      boxShadow: {
        "elev-1": "var(--shadow-1)",
        "elev-2": "var(--shadow-2)",
        "elev-3": "var(--shadow-3)",
      },
      transitionTimingFunction: {
        "out-soft": "var(--ease-out)",
      },
    },
  },
  plugins: [],
};

export default config;
