/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#05070C',
          900: '#0B0F19',
          800: '#151B2C',
          700: '#1F293D',
          600: '#2A374E',
        },
        primary: {
          500: '#6366F1', // Premium Indigo
          600: '#4F46E5',
          700: '#4338CA',
        },
        accent: {
          500: '#10B981', // Emerald
          600: '#059669',
        }
      }
    },
  },
  plugins: [],
}
