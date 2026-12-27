/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1c2a3d",
        sub: "#5b6b7d",
        accent: { DEFAULT: "#2c6e8a", light: "#5b8db8", soft: "#eaf3f8" },
        warm: "#d4a030",
        good: "#4a8b6f",
        bad: "#b0533e",
        surface: "#f4f8fc",
        line: "#c7d3de",
        deep: "#0b1c2c",
      },
      fontFamily: {
        sans: [
          "Figtree",
          "Segoe UI",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        card: "0.75rem",
      },
    },
  },
  plugins: [],
};
