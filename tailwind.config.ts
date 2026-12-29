import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx,js,jsx,mdx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1.25rem', lg: '2rem' },
      screens: { '2xl': '1280px' },
    },
    extend: {
      // Taken from the CADD Software shield logo: red, black and the green globe.
      colors: {
        brand: {
          50: '#fff1f1',
          100: '#ffe0e1',
          200: '#ffc7c9',
          300: '#ffa0a4',
          400: '#ff666c',
          500: '#ed1b24',
          600: '#d3141c',
          700: '#b0151b',
          800: '#8f1519',
          900: '#6f1417',
          950: '#3f0709',
        },
        accent: {
          50: '#ebfbf2',
          100: '#cff5df',
          200: '#a2eac3',
          300: '#66d99d',
          400: '#2fc377',
          500: '#06a853',
          600: '#019644',
          700: '#047638',
          800: '#085d2f',
          900: '#084c28',
        },
        ink: {
          50: '#f7f7f7',
          100: '#ededed',
          200: '#dcdcdc',
          300: '#bdbdbd',
          400: '#989898',
          500: '#767676',
          600: '#5c5c5c',
          700: '#484848',
          800: '#333333',
          900: '#1e1e1e',
          950: '#141414',
        },
        // Neutral greys, so nothing on the site leans blue.
        slate: {
          50: '#fafafa',
          100: '#f4f4f4',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#6f6f6f',
          600: '#525252',
          700: '#404040',
          800: '#2a2a2a',
          900: '#1b1b1b',
          950: '#101010',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        wordmark: ['var(--font-wordmark)', 'Impact', 'sans-serif'],
        display: ['var(--font-display)', 'Raleway', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'grid-light':
          'linear-gradient(to right, rgba(30,30,30,.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,30,30,.055) 1px, transparent 1px)',
        'grid-dark':
          'linear-gradient(to right, rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.06) 1px, transparent 1px)',
        'hero-glow':
          'radial-gradient(60% 60% at 50% 0%, rgba(237,27,36,.35) 0%, rgba(237,27,36,0) 70%)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,20,20,.04), 0 8px 30px rgba(20,20,20,.07)',
        lift: '0 10px 40px -12px rgba(143,21,25,.38)',
        glow: '0 0 0 1px rgba(237,27,36,.25), 0 18px 50px -18px rgba(237,27,36,.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        grow: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.21,.6,.35,1) both',
        'fade-in': 'fade-in .5s ease both',
        marquee: 'marquee 32s linear infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};

export default config;
