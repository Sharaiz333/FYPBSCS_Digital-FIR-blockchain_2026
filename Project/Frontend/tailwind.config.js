/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#071F1A", 900: "#0B2923", 800: "#123B32", 700: "#1C5145" },
        accent: { 600: "#A8894E", 700: "#8C703D" },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      boxShadow: {
        soft: "0 12px 32px rgba(13, 42, 35, 0.07)",
        panel: "0 4px 18px rgba(13, 42, 35, 0.05)",
      },
    },
  },
  plugins: [],
};
