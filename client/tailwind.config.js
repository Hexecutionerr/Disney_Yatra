/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ocean: {
          DEFAULT: "#0B2B3C",
          light: "#14455E",
          dark: "#071D29",
        },
        sunset: {
          DEFAULT: "#D97706",
          hover: "#B45309",
          soft: "#FEF3C7",
        },
        coral: {
          DEFAULT: "#E05A47",
          hover: "#C84836",
        },
        sand: {
          DEFAULT: "#FAF8F5",
          border: "#EAE5DD",
          muted: "#F3EFE9",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(11, 43, 60, 0.10)",
        card: "0 4px 20px -4px rgba(11, 43, 60, 0.08)",
        hover: "0 20px 38px -12px rgba(11, 43, 60, 0.16)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
