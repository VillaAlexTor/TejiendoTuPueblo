import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        indigo: { noche: "#1B1F4B" },
        fucsia: "#D6247A",
        turquesa: "#1FB5A8",
        azafran: "#F4A81D",
        bermellon: "#E8452C",
        lana: "#F6F3FF",
        roca: "#C98B4E",
        hoja: "#8FAE4B",
        cielo: "#8AD3F5",
      },
      fontFamily: {
        display: ['"Lilita One"', "Trebuchet MS", "sans-serif"],
        body: ['"Atkinson Hyperlegible"', "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
