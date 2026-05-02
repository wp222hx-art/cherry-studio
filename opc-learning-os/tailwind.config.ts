import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#0a0e1a', soft: '#0f1525', card: '#141b2e' },
        primary: { DEFAULT: '#5b8cff', dark: '#3d6dff' },
        accent: { DEFAULT: '#8b5cf6', pink: '#ec4899', cyan: '#06b6d4' },
        line: '#1e2740'
      },
      boxShadow: {
        glow: '0 0 30px rgba(91,140,255,0.25)'
      }
    }
  },
  plugins: []
};
export default config;
