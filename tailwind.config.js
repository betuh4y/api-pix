/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1e4d35',
          md: '#2d6a4f',
          lt: '#40916c',
          xl: '#52b788',
          bg: '#eaf4ee',
          50: '#f3faf5',
        },
        ink: {
          DEFAULT: '#0f1c14',
          2: '#2e3d34',
          3: '#5a6b62',
          4: '#8fa396',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 24px rgba(0,0,0,.10), 0 2px 6px rgba(0,0,0,.05)',
      },
    },
  },
  plugins: [],
};
