/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        gov: {
          navy:  "#1B2A4A",
          blue:  "#2C5282",
          gold:  "#C8A951",
          "gold-light": "#F5EDD5",
          bg:    "#F0F2F5",
          border:"#D1D9E0",
          text:  "#1A202C",
          muted: "#64748B",
        }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      fontSize: { "2xs": "0.65rem" },
      borderRadius: { gov: "3px" },
    }
  },
  plugins: [],
}
