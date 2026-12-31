/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142D5C',
          50: '#EEF2F9',
          100: '#D9E2F2',
          200: '#B5C6E6',
          300: '#84A0D4',
          400: '#5077BE',
          500: '#2E55A0',
          600: '#1F4180',
          700: '#142D5C',
          800: '#0F2246',
          900: '#0A1730',
        },
        brand: {
          blue: '#3867E8',
          'blue-dark': '#2A52C4',
          purple: '#7C5CE7',
          'purple-dark': '#6445CE',
        },
        surface: {
          DEFAULT: '#F5F7FB',
          card: '#FFFFFF',
          muted: '#ECEFF5',
        },
        ink: {
          DEFAULT: '#172033',
          muted: '#697386',
          subtle: '#8A94A6',
        },
        status: {
          success: '#16A34A',
          warning: '#F59E0B',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(20, 45, 92, 0.05), 0 1px 2px rgba(20, 45, 92, 0.03)',
        'card-hover': '0 10px 28px rgba(20, 45, 92, 0.09), 0 2px 6px rgba(20, 45, 92, 0.04)',
        elevated: '0 20px 45px rgba(20, 45, 92, 0.12)',
        nav: '0 2px 12px rgba(20, 45, 92, 0.06)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
