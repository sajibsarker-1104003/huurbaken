import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0A1830', // hero / footer
        ink: { DEFAULT: '#10233D', soft: '#4B5B6E', line: '#D5DCE4' },
        beacon: { DEFAULT: '#FFB02E', deep: '#B36B00', wash: '#FFF1D6' },
        paper: { DEFAULT: '#F3F5F7', white: '#FFFFFF' },
        moss: { DEFAULT: '#2E7D5B', wash: '#E3F2EA' },
        brick: '#B3261E',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        beam: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
      },
      animation: { beam: 'beam 5s ease-in-out infinite' },
    },
  },
  plugins: [],
} satisfies Config;
