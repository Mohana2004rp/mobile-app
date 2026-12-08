/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playpen Sans"', '"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['"Playpen Sans"', '"Plus Jakarta Sans"', 'sans-serif'],
        clean: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        navy: {
          950: '#080C15',
          900: '#0A0F1A',
          850: '#0E1523',
          800: '#111927',
          700: '#162033',
        },
        emeraldBrand: '#10B981',
        cyanBrand: '#0EA5E9',
      },
    },
  },
  plugins: [],
};
