/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#F4F7FB',
          sidebar: '#101D33',
          blue: '#2563EB',
          navy: '#153E75',
          red: '#DC3545',
          amber: '#F4A62A',
          teal: '#159B83',
          text: '#172B4D',
          muted: '#5E6C84',
          border: '#E2E8F0',
          card: '#FFFFFF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
