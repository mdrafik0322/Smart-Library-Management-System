/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0C0A0E',
          900: '#161320',
          800: '#1E1B2E',
          700: '#2D2845',
          600: '#3D3860',
        },
        parchment: {
          50:  '#FDF8F0',
          100: '#FAF0DC',
          200: '#F5E2B8',
        },
        gold: {
          400: '#F0BE5A',
          500: '#E8A825',
          600: '#C8901A',
        },
        sage: {
          400: '#7AAF8A',
          500: '#5A9470',
          600: '#3D7A55',
        },
        crimson: {
          400: '#E05A6A',
          500: '#C8384A',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        lg: '0.625rem',
        xl: '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'card':       '0 1px 3px rgba(0,0,0,.08), 0 4px 16px rgba(0,0,0,.06)',
        'card-hover': '0 4px 8px rgba(0,0,0,.1), 0 12px 32px rgba(0,0,0,.1)',
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer':  'shimmer 1.6s infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
