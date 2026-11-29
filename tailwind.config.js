/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          900: "#0b1726",
          800: "#14283F", // Main Primary Color
          700: "#1e3a5f",
          600: "#2a4f7e",
          500: "#3b689f",
        },
        accent: {
          DEFAULT: "#2563EB", // Accent Royal Blue
          hover: "#1D4ED8",
          subtle: "#EFF6FF",
        },
        surface: {
          bg: "#F5F7FA", // Background Color
          card: "#FFFFFF",
          subtle: "#F8FAFC",
          muted: "#F1F5F9",
        },
        border: {
          DEFAULT: "#E2E8F0",
          strong: "#CBD5E1",
        },
      },
      fontFamily: {
        sans: [
          "Pretendard Variable",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "Roboto",
          "Helvetica Neue",
          "Segoe UI",
          "Apple SD Gothic Neo",
          "Noto Sans KR",
          "Malgun Gothic",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
