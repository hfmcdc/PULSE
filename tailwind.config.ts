import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0B0D10', 900: '#11141A', 800: '#181C24', 700: '#232935' },
        line: '#2A3140',
        t1: '#E8ECF2',
        t2: '#A3ACBB',
        t3: '#6B7586',
        signal: '#C6FF3D',
        danger: '#FF5A4D',
        success: '#3DDC97',
        reflex: '#FF5A4D',
        memory: '#A78BFA',
        logic: '#38D5F0',
        speed: '#FFB938',
        strategy: '#FF6FB5',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Arial Narrow', 'system-ui', 'sans-serif'],
        sans: ['var(--font-ui)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'Menlo', 'monospace'],
      },
      borderRadius: { sm: '4px', DEFAULT: '8px', lg: '12px' },
      transitionTimingFunction: { pulse: 'cubic-bezier(0.2, 0, 0, 1)' },
    },
  },
  plugins: [],
};
export default config;
