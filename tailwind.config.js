/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0D0D0D",
        card: "#1A1A2E",
        surface: "#16213E",
        border: "#2A2A3E",
        accent: "#00C853",
        warning: "#FF6B35",
        danger: "#FF4444",
        info: "#448AFF",
        purple: "#7C4DFF",
      },
    },
  },
  plugins: [],
};
