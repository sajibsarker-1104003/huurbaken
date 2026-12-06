import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        night: '#0A1830',
        ink: {
          DEFAULT: '#10233D',
          soft: '#4B5B6E',
          line: '#D5DCE4',
        },
        beacon: {
          DEFAULT: '#FFB02E',
          deep: '#B36B00',
          wash: '#FFF1D6',
        },
        paper: {
          DEFAULT: '#F3F5F7',
          white: '#FFFFFF',
        },
        moss: {
          DEFAULT: '#2E7D5B',
          wash: '#E3F2EA',
        },
        brick: '#B3261E',
        surface: '#FFFFFF',
        elevated: '#FFFFFF',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
