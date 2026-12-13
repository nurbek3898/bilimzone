import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#EEF3FB",
          100: "#D9E3F5",
          200: "#B3C6EA",
          300: "#86A3D8",
          400: "#5A7EC0",
          500: "#3A5FA3",
          600: "#274A86",
          700: "#1A3A6E",
          800: "#102A57",
          900: "#0A1F44",
          950: "#06132B",
        },
        brand: {
          300: "#8DB4FF",
          400: "#5B93FF",
          500: "#2F76FF",
          600: "#1A5FEA",
          700: "#154DC0",
        },
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fill-bar": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "fill-down": {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fill-bar": "fill-bar 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.5s both",
        "fill-down": "fill-down 1.8s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both",
        "rise-in": "rise-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
