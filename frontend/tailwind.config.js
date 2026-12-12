/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        botanical: {
          DEFAULT: '#123B35',
          light: '#194D45',
          dark: '#0D2C27',
        },
        ocean: {
          DEFAULT: '#086394',
          hover: '#064E76',
          soft: '#DCECF5',
        },
        'fresh-lime': {
          DEFAULT: '#D8EEA0',
          hover: '#CAE687',
          soft: '#EEF7D6',
        },
        'ice-blue': {
          DEFAULT: '#EAF3F8',
          deep: '#DCEBF3',
        },
        'soft-ivory': {
          DEFAULT: '#F8FAF7',
        },
        midnight: {
          DEFAULT: '#19323C',
          soft: '#2B4955',
        },
        'slate-muted': {
          DEFAULT: '#60747E',
          light: '#8598A1',
        },
        'soft-border': {
          DEFAULT: '#DCE6E8',
          strong: '#C4D4D8',
        },
        // Harmonized semantic aliases
        forest: {
          DEFAULT: '#123B35',
          light: '#194D45',
          dark: '#0D2C27',
        },
        obsidian: {
          DEFAULT: '#19323C',
          soft: '#2B4955',
        },
        muted: {
          DEFAULT: '#60747E',
          light: '#8598A1',
        },
        beige: {
          DEFAULT: '#DCE6E8',
          dark: '#C4D4D8',
        },
        stone: {
          DEFAULT: '#EAF3F8',
          deep: '#DCE6E8',
        },
        ivory: {
          DEFAULT: '#F8FAF7',
          warm: '#EAF3F8',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(18, 59, 53, 0.06), 0 1px 3px rgba(25, 50, 60, 0.04)',
        elevated: '0 16px 40px -10px rgba(18, 59, 53, 0.14)',
      },
    },
  },
  plugins: [],
};
