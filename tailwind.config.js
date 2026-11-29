/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: { colors: { ink:"#090d18", panel:"#111827", line:"#243047", brand:"#7c5cff", mint:"#35d6b0" }, boxShadow: { glow:"0 0 35px rgba(124,92,255,.18)" } } },
  plugins: []
}
