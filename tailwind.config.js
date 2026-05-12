/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/components/**/*.{js,vue,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/plugins/**/*.{js,ts}',
    './app/app.vue',
    './app/error.vue',
  ],
  theme: {
    extend: {
      colors: {
        hacker: {
          bg: {
            primary: '#050505',
            secondary: '#0d0d0d',
            tertiary: '#141414',
          },
          neon: {
            green: '#39ff14',
            cyan: '#00f2ff',
            red: '#ff3131',
            yellow: '#fff700',
            purple: '#bc13fe',
          },
          text: {
            primary: '#f8f8f8',
            secondary: '#a0a0a0',
            muted: '#555555',
          },
          border: {
            primary: 'rgba(57, 255, 20, 0.3)',
            secondary: '#222222',
          },
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
