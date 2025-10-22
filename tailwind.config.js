/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0b1021',
      },
      fontFamily: {
        sans: ['var(--font-inter)'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(99, 102, 241, 0.35)'
      }
    },
  },
  plugins: [],
}
