import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        light: {
          bg: '#ffffff',
          'bg-secondary': '#f5f5f7',
          'bg-tertiary': '#e8e8ed',
          text: '#1d1d1f',
          'text-secondary': '#6e6e73',
          border: '#d2d2d7',
          accent: '#0071e3',
          'accent-hover': '#0077ed',
        },
        dark: {
          bg: '#000000',
          'bg-secondary': '#1c1c1e',
          'bg-tertiary': '#2c2c2e',
          text: '#f5f5f7',
          'text-secondary': '#98989d',
          border: '#38383a',
          accent: '#0a84ff',
          'accent-hover': '#409cff',
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      height: {
        'nav': '64px',
      },
      boxShadow: {
        'apple-sm': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'apple-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'apple-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [],
} satisfies Config;
