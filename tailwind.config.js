/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F5F5FF",
          100: "#EEEEFD",
          200: "#DEDDFB",
          500: "#5B4FE9",
          600: "#4B3EDB",
          700: "#3D31B8",
        },
        panel: "#F3F3FC",
        badge: "#5B4FE9",
        ink: {
          900: "#15131F",
          700: "#3A374A",
          500: "#6B6880",
          400: "#8B8898",
        },
        line: "#E6E5F0",
        sale: "#D2452C",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(21, 19, 31, 0.06)",
        selected: "0 0 0 2px #5B4FE9",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};
