/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      colors: {
        gold: {
          DEFAULT: '#f4e4c1',
          dark: '#d6c090',
          deep: '#bfa36a',
          hover: '#ebd5a0',
        },
      },
    },
  },
  plugins: [],
};
