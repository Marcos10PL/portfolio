import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Wartości są w src/style/base.css
      colors: {
        violet: "var(--violet)",
        lavender: "var(--lavender)",
        cyan: "var(--cyan)",
        ink: "var(--ink)",
        soft: "var(--soft)",
        line: "var(--line)",
        panel: "var(--panel)",
      },
      fontFamily: {
        body: "var(--font-body)",
        hand: "var(--font-hand)",
        name: "var(--font-name)",
      },
    },
  },
  plugins: [],
} satisfies Config;
