/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        accent: { DEFAULT: '#b45309', dark: '#92400e', soft: '#fef3e2' },
      },
    },
  },
  plugins: [],
};
