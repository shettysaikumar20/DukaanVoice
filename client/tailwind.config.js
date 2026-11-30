/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F4EEDB',
          300: '#EAE1C8',
        },
        dukaan: {
          green: {
            DEFAULT: '#134E3F',
            dark: '#0D382D',
            light: '#1B6B56',
            surface: '#E8F5F1',
            accent: '#2ECC71'
          },
          saffron: {
            DEFAULT: '#E67E22',
            hover: '#D35400',
            light: '#FDF2E9',
            surface: '#FEF9E7'
          },
          gold: '#F39C12',
          danger: '#E74C3C',
          slate: '#2C3E50',
          muted: '#7F8C8D'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'sans-serif'],
      },
      boxShadow: {
        'dukaan': '0 8px 30px rgba(19, 78, 63, 0.08)',
        'dukaan-lg': '0 14px 40px rgba(19, 78, 63, 0.12)',
        'mic': '0 0 0 10px rgba(19, 78, 63, 0.15), 0 10px 30px rgba(19, 78, 63, 0.3)',
        'mic-active': '0 0 0 14px rgba(230, 126, 34, 0.25), 0 0 0 24px rgba(230, 126, 34, 0.15)'
      },
      animation: {
        'pulse-subtle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 1.5s linear infinite',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.95)', opacity: '1' },
          '100%': { transform: 'scale(1.4)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
