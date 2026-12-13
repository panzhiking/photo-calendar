/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FDF9F4',
        sand: '#F5EDE3',
        clay: '#B9633B',
        'clay-dark': '#9B4F2C',
        ink: '#33291F',
        sage: '#84906F',
        blush: '#E2A99A',
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 34px rgba(51, 41, 31, 0.09)',
        card: '0 2px 14px rgba(51, 41, 31, 0.10)',
      },
    },
  },
  plugins: [],
}
