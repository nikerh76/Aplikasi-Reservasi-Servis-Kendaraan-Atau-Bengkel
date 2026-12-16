import type { Config } from 'tailwindcss'

/**
 * Design tokens AutoCare.
 * Sumber: instruksi project (Navy/Blue/Orange) + DESIGN.md Google Stitch.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#172554', 800: '#1e2d5e', 700: '#263a73' },
        brand: { DEFAULT: '#2563EB', 600: '#1D4ED8', 50: '#EFF4FF', 100: '#DBEAFE' },
        accent: { DEFAULT: '#F59E0B', 600: '#D97706', 50: '#FFFBEB', 100: '#FEF3C7' },
        canvas: '#F8FAFC',
        ink: { DEFAULT: '#1E293B', muted: '#64748B', subtle: '#94A3B8' },
        line: { DEFAULT: '#E2E8F0', strong: '#CBD5E1' },
        success: { DEFAULT: '#059669', soft: '#D1FAE5' },
        danger: { DEFAULT: '#DC2626', soft: '#FEE2E2' },
        status: {
          waitBg: '#FEF3C7', waitFg: '#D97706',
          workBg: '#DBEAFE', workFg: '#2563EB',
          doneBg: '#D1FAE5', doneFg: '#059669',
        },
      },
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '0.75rem' },
      boxShadow: {
        float: '0 10px 25px -5px rgba(15,23,42,0.08), 0 4px 10px -2px rgba(15,23,42,0.04)',
      },
      keyframes: {
        'toast-in': { from: { opacity: '0', transform: 'translateX(12px)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pop-in': { from: { opacity: '0', transform: 'translate(-50%,-48%) scale(.97)' }, to: { opacity: '1', transform: 'translate(-50%,-50%) scale(1)' } },
      },
      animation: {
        'toast-in': 'toast-in .2s ease-out',
        'fade-in': 'fade-in .15s ease-out',
        'pop-in': 'pop-in .15s ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config
