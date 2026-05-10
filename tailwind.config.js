/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          900: '#0f172a',
          50: '#f8fafc',
        },
        accent: '#7c3aed',
      },
      fontFamily: {
        body: ['Inter', 'sans-serif'],
        display: ['Lora', 'serif'],
      },
    },
  },
  plugins: [],
}

