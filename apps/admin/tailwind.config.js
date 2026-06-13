/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
      extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9e8ff',
          200: '#b6d3ff',
          300: '#88b6ff',
          400: '#5a96ff',
          500: '#2f74ff',
          600: '#1f5fd1',
          700: '#194ca8',
          800: '#173d82',
          900: '#122d5c',
        },
        accent: {
          50: '#fff8e8',
          100: '#feefc6',
          200: '#fde18f',
          300: '#fbd35b',
          400: '#f6c02f',
          500: '#e8a800',
          600: '#c98b00',
          700: '#9f6b00',
          800: '#735000',
          900: '#513800',
        },
        admin: {
          sidebar: '#07111f',
          header: '#0c1728',
          bg: '#f3f6fb',
          surface: '#ffffff',
          surfaceAlt: '#eef3fb',
          border: '#d8e0ee',
          text: '#10233f',
          muted: '#5f718b',
        }
      },
    },
  },
  plugins: [],
}
