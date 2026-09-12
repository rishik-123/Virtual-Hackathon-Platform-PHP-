/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        studio: {
          950: '#07090E',
          900: '#0D1117',
          850: '#131822',
          800: '#161B26',
          700: '#212936',
          600: '#323E50',
          500: '#4A5B73',
          400: '#7E91AC',
          300: '#A9B7CB',
          200: '#D2DBE7',
          100: '#F0F4F8',
        },
        brand: {
          primary: '#6366F1',
          hover: '#4F46E5',
          accent: '#06B6D4',
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          glow: 'rgba(99, 102, 241, 0.25)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'recording-glow': 'recordingPulse 2s infinite',
      },
      keyframes: {
        recordingPulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.08)' },
        }
      }
    },
  },
  plugins: [],
}
