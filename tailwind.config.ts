import type { Config } from "tailwindcss";

/**
 * HandOnMe Tailwind configuration.
 *
 * Note: this project uses Tailwind CSS v4, which is primarily configured
 * through CSS (`@theme` in app/globals.css). This file is wired in via the
 * `@config` directive in globals.css and mirrors the brand color tokens so
 * they are also available here for tooling and IntelliSense.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#1b6b3a",
          deep: "#0d3d20",
          light: "#2a8b50",
        },
        mint: {
          DEFAULT: "#e8f5ee",
          dark: "#c8e6d4",
        },
        cream: "#f7faf8",
        dark: "#0c1a12",
        mid: "#3d5a47",
        muted: "#64748b",
      },
    },
  },
  plugins: [],
};

export default config;
