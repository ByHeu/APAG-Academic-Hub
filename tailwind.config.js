import { fontFamily } from "tailwindcss/defaultTheme";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', ...fontFamily.sans],
        mono: ['"JetBrains Mono"', ...fontFamily.mono],
      },
      colors: {
        brand: {
          navy: "#1B2559",
          navyHover: "#131B43",
          navyLight: "#EEF2FA",
          navyAccent: "#2B3674",
          red: "#C91C23",
          redHover: "#A8151B",
          redLight: "#FDF2F2",
          redSubtle: "#FFF5F5",
        },
        surface: {
          canvas: "#F5F6F8",
          card: "#FFFFFF",
          muted: "#ECEFF4",
          border: "#E2E8F0",
          control: "#7C8B9E",
        },
        border: "#E2E8F0",
        input: "#CBD5E1",
        ring: "#1B2559",
        background: "#F5F6F8",
        foreground: "#0F172A",
        primary: {
          DEFAULT: "#1B2559",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#EEF2FA",
          foreground: "#1B2559",
        },
        destructive: {
          DEFAULT: "#C91C23",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#ECEFF4",
          foreground: "#475569",
        },
        accent: {
          DEFAULT: "#EEF2FA",
          foreground: "#1B2559",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#0F172A",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#0F172A",
        },
      },
      boxShadow: {
        xs: "0 1px 2px rgba(15, 23, 42, 0.04)",
        card: "0 1px 2px rgba(15, 23, 42, 0.04)",
        modal: "0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};
