/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: { colors: { ink:"#090d18", panel:"#111827", line:"#4a4029", brand:"#e8b84a", mint:"#35d6b0" }, boxShadow: { glow:"0 0 35px rgba(232,184,74,.22)" } } },
  plugins: []
}
