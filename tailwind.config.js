/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Wabi-sabi / Scandinavian palette
        washi: {
          50: '#FDFCFB',   // 和紙 - rice paper white
          100: '#F9F6F2',  // warm white
          200: '#F0EBE3',  // soft cream
          300: '#E5DED3',  // aged paper
        },
        sumi: {
          50: '#8B8680',   // light ink
          100: '#6B6560',  // medium ink
          200: '#4A4540',  // dark ink
          300: '#2D2A27',  // deep ink
          400: '#1A1816',  // 墨 - sumi black
        },
        koke: {
          100: '#A8B5A0',  // 苔 - moss light
          200: '#7D8B74',  // moss medium
          300: '#5A6652',  // moss dark
        },
        cha: {
          100: '#C4B5A5',  // 茶 - tea light
          200: '#A89580',  // tea medium
          300: '#8B7355',  // tea dark
        },
        sakura: {
          100: '#F5E6E8',  // 桜 - cherry blossom light
          200: '#E8CED2',  // cherry blossom medium
        },
      },
      fontFamily: {
        // Elegant serif for headings
        serif: ['Cormorant Garamond', 'Noto Serif JP', 'serif'],
        // Clean sans for body
        sans: ['Karla', 'Noto Sans JP', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 4s ease-in-out infinite',
        'breathe': 'breathe 8s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        'organic': '60% 40% 50% 50% / 50% 50% 40% 60%',
      },
      boxShadow: {
        'washi': '0 2px 20px rgba(45, 42, 39, 0.06)',
        'washi-lg': '0 8px 40px rgba(45, 42, 39, 0.08)',
        'inner-subtle': 'inset 0 2px 4px rgba(45, 42, 39, 0.04)',
      },
    },
  },
  plugins: [],
}
