import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fbf8f3',
          100: '#f5efe5',
          200: '#eadbc7',
          300: '#dec4a5',
          400: '#d4af84',
          500: '#c5955b', // Main light brown
          600: '#b87c47',
          700: '#996137',
          800: '#7f5132',
          900: '#66432b',
          950: '#382214',
        },
        brand: {
          dark: '#0a0a09', // Very dark warm gray/brown for dark mode backgrounds
          light: '#FDFBF7', // Off-white/beige for light mode backgrounds
          card: '#151413', // Slightly lighter than dark for cards
          glass: 'rgba(255, 255, 255, 0.03)',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
      },
    },
  },
  plugins: [],
}
export default config
