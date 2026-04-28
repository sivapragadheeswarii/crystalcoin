/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#00E5A8',   // Neon Green
        'brand-secondary': '#4F8CFF', // Bright Blue
        'brand-accent': '#7C3AED',    // Purple
        'brand-orange': '#F59E0B',    // Vibrant Orange
        'brand-red': '#EF4444',       // Vibrant Red
        'brand-background': '#0B0F1A', // Deep Dark Navy
        'brand-card': '#121826',      // Dark Card
        'brand-border': '#1F2937',    // Grayish Border
        'brand-subtext': '#9CA3AF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
