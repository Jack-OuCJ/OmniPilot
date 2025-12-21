import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      animation: {
        'fly-in': 'flyIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        flyIn: {
          'from': {
            transform: 'scale(0.8) translateY(-20px)',
            opacity: '0',
          },
          'to': {
            transform: 'scale(1) translateY(0)',
            opacity: '1',
          },
        },
      },
    },
  },
  plugins: [],
}
export default config
