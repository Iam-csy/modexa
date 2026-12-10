/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F8FA',
        ink: '#1B1F27',
        muted: '#667085',
        line: '#E3E6EB',
        accent: {
          50: '#E9F6F6',
          100: '#CBEBEC',
          600: '#0E7C86',
          700: '#0A6169',
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.05)',
      },
    },
  },
  plugins: [],
};
