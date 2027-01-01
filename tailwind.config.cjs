/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        olive: {
          100: '#F5F5F4',
        },
      },
      borderRadius: {
        xl: '1.5rem',
        '2xl': '2rem',
      },
    },
    fontFamily: {
      sans: ['system-ui', 'sans-serif', '-apple-system', 'PP Neue Montreal'],
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
