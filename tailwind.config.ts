import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        DEFAULT: "0.5rem",
      },
      colors: {
        border: "var(--shell-border)",
        background: "var(--shell-bg)",
        foreground: "var(--shell-text)",
        muted: {
          DEFAULT: "var(--shell-muted)",
          foreground: "var(--shell-muted)",
        },
        accent: {
          DEFAULT: "var(--shell-accent)",
          foreground: "var(--shell-accent-foreground)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
