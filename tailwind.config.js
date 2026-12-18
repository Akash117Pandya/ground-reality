/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142238',
          soft: '#1E314B',
          line: '#213A5B',
        },
        workspace: '#F3F6FA',
        subtle: '#EDF2F7',
        card: '#FFFFFF',
        accent: {
          DEFAULT: '#0F766E',
          soft: '#E6F3F1',
          dark: '#115E59',
        },
        signal: '#14B8A6',
        blue: '#3B82F6',
        steel: {
          DEFAULT: '#3976C6',
          soft: '#E8EEF9',
          dark: '#2F64A8',
        },
        info: {
          DEFAULT: '#2563EB',
          soft: '#DBEAFE',
          dark: '#1D4ED8',
        },
        ink: {
          DEFAULT: '#172033',
          muted: '#64748B',
          faint: '#94A3B8',
        },
        line: '#E2E8F0',
        'line-strong': '#CBD5E1',
        success: {
          DEFAULT: '#15803D',
          soft: '#DCFCE7',
        },
        warning: {
          DEFAULT: '#D97706',
          soft: '#FEF3C7',
        },
        danger: {
          DEFAULT: '#DC2626',
          soft: '#FEE2E2',
        },
        neutral: {
          DEFAULT: '#64748B',
          soft: '#F1F5F9',
        },
        focus: '#14B8A6',
        saffron: '#FF9933',
        indianGreen: '#138808',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['11px', '16px'],
        xs: ['12px', '18px'],
        sm: ['13px', '20px'],
        base: ['14px', '22px'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 34, 56, 0.04), 0 1px 3px rgba(20, 34, 56, 0.06)',
        raised: '0 4px 16px rgba(20, 34, 56, 0.10)',
        drawer: '0 24px 48px rgba(20, 34, 56, 0.28)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.97) translateY(-4px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 160ms ease-out',
        'fade-up': 'fade-up 220ms ease-out',
        'slide-in': 'slide-in 200ms ease-out',
        'pop-in': 'pop-in 140ms ease-out',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
}