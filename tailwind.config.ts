import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Brand (from brief)
        brand: {
          DEFAULT: "#43C7BB", // primary
          soft: "#7DE4DD", // secondary
          deep: "#0F6F68", // accent
          50: "#EEFBF9",
          100: "#D6F5F1",
          200: "#AFEAE3",
          300: "#7DE4DD",
          400: "#43C7BB",
          500: "#22A99D",
          600: "#178A80",
          700: "#0F6F68",
          800: "#0C5852",
          900: "#0A4742",
        },
        ink: "#0B1F1D", // near-black with teal undertone
        muted: "#5B6B69", // secondary text
        line: "#E2EFED", // hairline borders
        surface: "#F4FBFA", // tinted card surface
        // Gamification
        xp: "#F5B544", // gold
        flame: "#FF7A45", // streak flame
        success: "#22B07D",
        danger: "#E5533C",
      },
      fontFamily: {
        // Display = friendly rounded; body = clean UI; jp = Japanese coverage
        display: ["var(--font-display)", "ui-rounded", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "var(--font-jp)", "system-ui", "sans-serif"],
        jp: ["var(--font-jp)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,31,29,0.04), 0 8px 24px rgba(11,31,29,0.06)",
        pop: "0 12px 32px rgba(15,111,104,0.18)",
        // 3D "pressable" button (Duolingo-style)
        btn: "0 4px 0 0 #0F6F68",
        "btn-soft": "0 4px 0 0 #178A80",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.92)" },
          "60%": { transform: "scale(1.04)" },
          "100%": { transform: "scale(1)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(1)", opacity: "0.5" },
          "100%": { transform: "scale(1.8)", opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both",
        pop: "pop 0.3s cubic-bezier(0.16,1,0.3,1) both",
        "pulse-ring": "pulse-ring 1.4s ease-out infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
