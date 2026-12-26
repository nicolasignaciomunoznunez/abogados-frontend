import colors from 'tailwindcss/colors';

// Paleta del estudio: azul marino (primary), latón (acento) y grises pizarra (secondary).
// Igual que en InfraExpert: no usar blue/gray/green/red directamente, sino estos tokens.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f2f5f9',
          100: '#e2e8f1',
          200: '#c6d2e3',
          300: '#9db1cd',
          400: '#6d89b0',
          500: '#4b6a95',
          600: '#38547b',
          700: '#2d4464',
          800: '#233653',
          900: '#1b2a41',
          950: '#111b2b',
        },
        acento: {
          50: '#faf7f1',
          100: '#f2ebdc',
          200: '#e4d5b6',
          300: '#d2b886',
          400: '#c19e62',
          500: '#b0874a',
          600: '#956f3d',
          700: '#775733',
          800: '#62482f',
          900: '#523d2a',
        },
        whatsapp: { 600: '#0e7f43', 700: '#0a6334' },
        secondary: colors.slate,
        success: colors.green,
        warning: colors.amber,
        error: colors.red,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
