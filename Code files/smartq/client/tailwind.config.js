/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f9',
          100: '#dce5f2',
          200: '#b9cbe5',
          500: '#2d5284',
          600: '#1e3a5f',
          700: '#162d4c',
          800: '#11233c',
          900: '#0b192c',
        },
        primary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 37, 68, 0.06), 0 1px 2px -1px rgba(15, 37, 68, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(15, 37, 68, 0.08), 0 4px 10px -6px rgba(15, 37, 68, 0.04)',
      },
    },
  },
  plugins: [],
};
