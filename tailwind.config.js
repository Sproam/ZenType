/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        background: '#1e1e2e', // Dark theme background suggestions based on "ZenType"
        surface: '#313244',
        primary: '#cba6f7',
        correct: '#a6e3a1',
        incorrect: '#f38ba8',
        subtext: '#a6adc8',
      }
    },
  },
  plugins: [],
}
